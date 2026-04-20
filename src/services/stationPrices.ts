import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp
} from "firebase/firestore";
import { db } from "@/services/firebase";
import type { FuelType } from "@/types/fuel";
import type { PricePoint, StationPrice, StationReportInput } from "@/types/station";

type SummaryDoc = {
  stationId: string;
  stationName: string;
  address: string;
  latitude: number;
  longitude: number;
  latestPrices?: Record<string, { price: number; updatedAt: string }>;
  latestUpdatedAt?: string;
};

export async function getStationSummary(stationId: string): Promise<SummaryDoc | null> {
  const snapshot = await getDoc(doc(db, "station_summaries", stationId));
  return snapshot.exists() ? (snapshot.data() as SummaryDoc) : null;
}

export async function getStationSummaries(
  stationIds: string[]
): Promise<Record<string, SummaryDoc>> {
  const entries = await Promise.all(
    stationIds.map(async (stationId) => {
      const summary = await getStationSummary(stationId);
      return [stationId, summary] as const;
    })
  );

  return entries.reduce<Record<string, SummaryDoc>>((acc, [stationId, summary]) => {
    if (summary) acc[stationId] = summary;
    return acc;
  }, {});
}

export function mapSummaryToPrices(
  latestPrices?: Record<string, { price: number; updatedAt: string }>
): StationPrice[] {
  if (!latestPrices) return [];

  return Object.entries(latestPrices).map(([fuelType, value]) => ({
    fuelType: fuelType as FuelType,
    price: value.price,
    updatedAt: value.updatedAt
  }));
}

export async function reportCurrentPrice(input: StationReportInput) {
  const reportRef = doc(collection(db, "stations", input.stationId, "reports"));
  const summaryRef = doc(db, "station_summaries", input.stationId);

  await runTransaction(db, async (transaction) => {
    const summarySnapshot = await transaction.get(summaryRef);
    const nowIso = new Date().toISOString();

    const previous = summarySnapshot.exists()
      ? (summarySnapshot.data() as SummaryDoc)
      : undefined;

    const latestPrices = {
      ...(previous?.latestPrices ?? {}),
      [input.fuelType]: {
        price: input.price,
        updatedAt: nowIso
      }
    };

    transaction.set(reportRef, {
      stationId: input.stationId,
      stationName: input.stationName,
      address: input.address,
      latitude: input.latitude,
      longitude: input.longitude,
      fuelType: input.fuelType,
      price: input.price,
      reportedByUid: input.reportedByUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      source: "community"
    });

    transaction.set(
      summaryRef,
      {
        stationId: input.stationId,
        stationName: input.stationName,
        address: input.address,
        latitude: input.latitude,
        longitude: input.longitude,
        latestPrices,
        latestUpdatedAt: nowIso,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  });
}

export async function getStationPriceHistory(
  stationId: string,
  fuelType: FuelType
): Promise<PricePoint[]> {
  const reportsQuery = query(
    collection(db, "stations", stationId, "reports"),
    orderBy("createdAt", "desc"),
    limit(20)
  );

  const snapshot = await getDocs(reportsQuery);

  return snapshot.docs
    .map((item) => {
      const data = item.data() as {
        fuelType: FuelType;
        price: number;
        createdAt?: { toDate?: () => Date };
      };

      if (data.fuelType !== fuelType) return null;

      return {
        fuelType: data.fuelType,
        price: data.price,
        reportedAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString()
      };
    })
    .filter((item): item is PricePoint => Boolean(item))
    .reverse();
}
