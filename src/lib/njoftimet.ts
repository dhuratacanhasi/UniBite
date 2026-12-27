import * as Notifications from "expo-notifications";

import { minutaDorezimit } from "@/lib/eta";

const KANALI = "unibite-porosi";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Kërkon lejen dhe krijon kanalin Android (nuk nevojitet Play Store). */
export async function kerkoLejenNjoftimeve(): Promise<boolean> {
  try {
    await Notifications.setNotificationChannelAsync(KANALI, {
      name: "Përditësimet e porosisë",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#7C3AED",
    });

    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted";
  } catch {
    // Lejet/njoftimet mund të mos jenë të disponueshme (p.sh. web ose pajisje pa suport).
    return false;
  }
}

export type TekstetNjoftimit = {
  pergjitje: string;
  rruge: string;
  mberritje: string;
  mberritur: string;
};

/** Cakton njoftimet lokale që funksionojnë edhe kur app-i është mbyllur. */
export async function caktoNjoftimetPorosise(
  porosiId: string,
  restorantId: string,
  emriRestorantit: string,
  tekste: TekstetNjoftimit
): Promise<void> {
  const totali = minutaDorezimit(restorantId, emriRestorantit);
  const hapa = [
    { emri: "pergjitje", sekonda: 5 * 60, teksti: tekste.pergjitje },
    { emri: "rruge", sekonda: 15 * 60, teksti: tekste.rruge },
    {
      emri: "mberritje",
      sekonda: Math.max(16, totali - 2) * 60,
      teksti: tekste.mberritje,
    },
    {
      emri: "mberritur",
      sekonda: totali * 60,
      teksti: tekste.mberritur,
    },
  ];

  for (const hap of hapa) {
    await Notifications.scheduleNotificationAsync({
      identifier: `unibite-${porosiId}-${hap.emri}`,
      content: {
        title: "UniBite",
        body: hap.teksti,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: hap.sekonda,
        channelId: KANALI,
      },
    });
  }
}

/** Njoftim i menjëhershëm për pronarin kur vjen një porosi e re (app-i hapur). */
export async function njoftoPorosiTeRe(kodi: string, emriRestorantit: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Porosi e re · UniBite",
      body: `${emriRestorantit}${kodi ? ` · ${kodi}` : ""}`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 1,
      repeats: false,
      channelId: KANALI,
    },
  });
}

/** Njoftim i menjëhershëm për klientin kur pronari ndryshon statusin e porosisë. */
export async function njoftoNdryshimStatusi(kodi: string, statusi: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Përditësim i porosisë · UniBite",
      body: `${kodi ? `${kodi}: ` : ""}${statusi}`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 1,
      repeats: false,
      channelId: KANALI,
    },
  });
}

/** Kur porosia dorëzohet, njoftimet e mbetura anulohen. */
export async function anuloNjoftimetPorosise(porosiId: string): Promise<void> {
  for (const emri of ["pergjitje", "rruge", "mberritje", "mberritur"]) {
    try {
      await Notifications.cancelScheduledNotificationAsync(`unibite-${porosiId}-${emri}`);
    } catch {
      // injoro
    }
  }
}
