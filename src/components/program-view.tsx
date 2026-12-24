"use client";

import { useState } from "react";
import PrintButton from "@/components/print-button";

export type ProgramEntry = {
  id: string;
  day: number;
  start: string;
  end: string;
  title: string;
  category: string;
  details: string;
};

const categoryLabels: Record<string, string> = {
  opening: "Açılış",
  conference: "Konferans",
  committee: "Komisyon Çalışması",
  meal: "Yemek",
  break: "Mola",
  closing: "Kapanış",
  other: "Genel",
};

export default function ProgramView({ schedule }: { schedule: ProgramEntry[] }) {
  const hasDay3 = schedule.some((item) => item.day === 3);
  const days = hasDay3 ? [1, 2, 3] : [1, 2];
  const [activeDay, setActiveDay] = useState<number>(1);
  const entries = schedule.filter((item) => item.day === activeDay);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 8 }}>
        <div className="tab-bar" style={{ marginBottom: 0, flex: 1 }}>
          {days.map((day) => (
            <button
              key={day}
              type="button"
              className={`tab-link ${activeDay === day ? "active" : ""}`}
              onClick={() => setActiveDay(day)}
            >
              Gün {day}
            </button>
          ))}
        </div>
        <div className="no-print">
          <PrintButton />
        </div>
      </div>

      {entries.length > 0 ? (
        <div className="timeline">
          {entries.map((item) => (
            <article key={item.id} className="timeline-item">
              <div className="timeline-time">
                {item.start}
                {item.end ? ` – ${item.end}` : ""}
              </div>
              <div>
                <h3>{item.title}</h3>
                {item.details && <p>{item.details}</p>}
              </div>
              <span className="tag">{categoryLabels[item.category] || categoryLabels.other}</span>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state" style={{ marginTop: 24 }}>
          <h3>Gün {activeDay} programı henüz açıklanmadı</h3>
          <p>Oturum saatleri ve detaylar kesinleştikçe bu alanda yayımlanacaktır.</p>
        </div>
      )}
    </div>
  );
}
