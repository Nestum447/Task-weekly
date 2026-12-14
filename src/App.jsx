
import { useState, useEffect } from "react";

export default function App() {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const saved = localStorage.getItem("calendar-month");
    return saved ? JSON.parse(saved) : new Date().getMonth();
  });

  const [currentYear, setCurrentYear] = useState(() => {
    const saved = localStorage.getItem("calendar-year");
    return saved ? JSON.parse(saved) : new Date().getFullYear();
  });

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks-month");
    return saved ? JSON.parse(saved) : [];
  });

  const [dragTask, setDragTask] = useState(null);

  useEffect(() => {
    localStorage.setItem("calendar-month", JSON.stringify(currentMonth));
    localStorage.setItem("calendar-year", JSON.stringify(currentYear));
  }, [currentMonth, currentYear]);

  useEffect(() => {
    localStorage.setItem("tasks-month", JSON.stringify(tasks));
  }, [tasks]);

  const date = new Date(currentYear, currentMonth);
  const monthName = date.toLocaleString("es-ES", { month: "long" });

  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startWeekday = firstDay.getDay();

  const addTask = (day) => {
    const text = prompt("Nueva tarea:");
    if (!text || !text.trim()) return;

    setTasks([
      ...tasks,
      {
        id: Date.now(),
        text: text.trim(),
        day,
        month: currentMonth,
        year: currentYear,
        done: false,
      },
    ]);
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const toggleDone = (id) => {
    setTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      )
    );
  };

  const handleDragStart = (task) => setDragTask(task);

  const handleDrop = (day) => {
    if (!dragTask) return;

    setTasks(
      tasks.map((t) =>
        t.id === dragTask.id
          ? { ...t, day, month: currentMonth, year: currentYear }
          : t
      )
    );

    setDragTask(null);
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const gridDays = [];

  for (let i = 0; i < startWeekday; i++) {
    gridDays.push(null);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    gridDays.push(d);
  }

  const today = new Date();
  const isToday = (day) =>
    day === today.getDate() &&
    currentMonth === today.getMonth() &&
    currentYear === today.getFullYear();

  return (
    <div className="p-2 sm:p-6 font-sans bg-slate-50 min-h-screen">

      {/* ENCABEZADO */}
      <div className="flex justify-between items-center mb-4 gap-2">

        <button
          onClick={prevMonth}
          className="px-3 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg shadow-sm font-bold"
        >
          ◀
        </button>

        <h2 className="text-lg sm:text-2xl font-bold text-center capitalize text-slate-800">
          {monthName} {currentYear}
        </h2>

        <button
          onClick={nextMonth}
          className="px-3 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg shadow-sm font-bold"
        >
          ▶
        </button>

      </div>

      {/* ENCABEZADOS DE LOS DIAS */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center font-bold mb-2 text-slate-700">

        {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => (
          <div
            key={d}
            className="p-2 bg-slate-200 rounded-lg text-[10px] sm:text-xs border border-slate-300"
          >
            {d}
          </div>
        ))}

      </div>

      {/* CALENDARIO */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">

        {gridDays.map((day, index) => (

          <div
            key={index}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => day && handleDrop(day)}
            className={`
              border-2
              rounded-xl
              min-h-[90px] sm:min-h-[110px]
              p-1
              shadow-sm
              overflow-hidden
              transition-all duration-200
              ${
                isToday(day)
                  ? "border-blue-500 bg-blue-50 shadow-md"
                  : "border-slate-300 bg-white hover:border-blue-400 hover:shadow-md"
              }
            `}
          >

            {day && (

              <div className="font-bold mb-1 flex justify-between items-center text-xs">

                <span
                  className={`
                    rounded-md px-2 py-1
                    ${
                      isToday(day)
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-700"
                    }
                  `}
                >
                  {day}
                </span>

                <button
                  onClick={() => addTask(day)}
                  className="text-green-600 hover:text-green-800 text-lg font-bold px-1"
                  title="Agregar tarea"
                >
                  +
                </button>

              </div>

            )}

            {tasks
              .filter(
                (t) =>
                  t.day === day &&
                  t.month === currentMonth &&
                  t.year === currentYear
              )
              .map((task) => (

                <TaskItem
                  key={task.id}
                  task={task}
                  toggleDone={toggleDone}
                  deleteTask={deleteTask}
                  handleDragStart={handleDragStart}
                />

              ))}

          </div>

        ))}

      </div>

    </div>
  );
}


// COMPONENTE DE TAREAS

function TaskItem({
  task,
  toggleDone,
  deleteTask,
  handleDragStart
}) {

  return (

    <div
      draggable
      onDragStart={() => handleDragStart(task)}
      className={`
        p-1 mb-1 rounded shadow-sm text-[10px]
        flex items-center gap-1 w-full min-w-0
        transition cursor-pointer
        ${
          task.done
            ? "bg-yellow-300 border border-yellow-500"
            : "bg-white border border-slate-200"
        }
      `}
    >

      <div
        onClick={() => toggleDone(task.id)}
        className="cursor-pointer flex items-center gap-1 flex-1 min-w-0"
      >

        <input
          type="checkbox"
          checked={task.done}
          readOnly
          className="scale-75 flex-shrink-0"
        />

        <span
          className={`
            flex-1 min-w-0
            whitespace-normal break-words
            text-[10px] leading-tight
            line-clamp-2
            ${task.done ? "line-through" : ""}
          `}
        >
          {task.text}
        </span>

      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();

          if (confirm("¿Deseas eliminar esta tarea?")) {
            deleteTask(task.id);
          }
        }}
        className="text-red-500 text-[10px] flex-shrink-0 px-0.5 leading-none"
        title="Eliminar tarea"
      >
        🗑️
      </button>

    </div>

  );
}
