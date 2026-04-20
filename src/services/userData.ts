import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  setDoc
} from "firebase/firestore";
import { db } from "@/services/firebase";
import type { PriceAlert } from "@/types/station";

type UserDoc = {
  favoriteStationIds?: string[];
  priceAlerts?: PriceAlert[];
};

export async function getUserData(uid: string): Promise<UserDoc> {
  const snapshot = await getDoc(doc(db, "users", uid));
  return snapshot.exists() ? (snapshot.data() as UserDoc) : {};
}

export async function addFavoriteStation(uid: string, stationId: string) {
  await setDoc(doc(db, "users", uid), { favoriteStationIds: arrayUnion(stationId) }, { merge: true });
}

export async function removeFavoriteStation(uid: string, stationId: string) {
  await setDoc(doc(db, "users", uid), { favoriteStationIds: arrayRemove(stationId) }, { merge: true });
}

export async function savePriceAlerts(uid: string, alerts: PriceAlert[]) {
  await setDoc(doc(db, "users", uid), { priceAlerts: alerts }, { merge: true });
}
