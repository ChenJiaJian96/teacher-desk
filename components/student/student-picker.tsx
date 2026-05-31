import type { Student, Team } from "@/lib/types";

export function StudentPicker({
  selectedStudentId,
  students,
  teams,
  onChange
}: {
  selectedStudentId: string;
  students: Student[];
  teams: Team[];
  onChange: (studentId: string) => void;
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">选择我是谁</h2>
          <p className="panel-subtitle">选中姓名后会自动加入对应小组。</p>
        </div>
      </div>
      <div className="panel-body">
        <div className="team-grid">
          {students.map((student) => {
            const team = teams.find((item) => item.id === student.teamId);
            const selected = student.id === selectedStudentId;
            return (
              <button
                className="list-item"
                key={student.id}
                onClick={() => onChange(student.id)}
                style={{
                  borderColor: selected ? team?.color : undefined,
                  boxShadow: selected ? `0 0 0 3px ${team?.color ?? "#2364d2"}22` : undefined,
                  textAlign: "left"
                }}
                type="button"
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      display: "grid",
                      width: 42,
                      height: 42,
                      placeItems: "center",
                      border: "2px solid #172033",
                      borderRadius: 8,
                      background: team?.color ?? "#2364d2",
                      color: "#fff",
                      fontWeight: 900
                    }}
                  >
                    {student.avatarCode}
                  </span>
                  <span>
                    <strong>{student.name}</strong>
                    <span className="panel-subtitle" style={{ display: "block" }}>
                      {team?.name ?? "未分组"}
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
