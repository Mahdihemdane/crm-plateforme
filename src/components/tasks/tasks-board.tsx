"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "@/components/ui/primitives";
import type { CompanyDto, TaskDto } from "@/lib/repository/types";
import {
  TASK_STATUS_LABELS,
  TASK_TYPE_LABELS,
  type TaskStatus,
  type TaskType,
} from "@/lib/schemas/task";
import { formatDateFr } from "@/lib/utils";

export interface TasksBoardProps {
  initialTasks: TaskDto[];
  companies: CompanyDto[];
}

export function TasksBoard({ initialTasks, companies }: TasksBoardProps) {
  const [tasks, setTasks] = useState<TaskDto[]>(initialTasks);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<TaskType>("APPEL");
  const [dueDate, setDueDate] = useState("2026-12-10");
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");

  async function handleCreateTask(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        type,
        dueDate,
        companyId: companyId || undefined,
      }),
    });
    if (response.ok) {
      const created = (await response.json()) as TaskDto;
      setTasks((prev) => [created, ...prev]);
      setTitle("");
    }
  }

  async function handleStatusChange(taskId: string, status: TaskStatus) {
    const response = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      const updated = (await response.json()) as TaskDto;
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    }
  }

  async function handleDelete(taskId: string) {
    const response = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    if (response.ok) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Planifier une action commerciale</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateTask} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Input
              placeholder="Intitulé de la tâche *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="lg:col-span-2"
            />
            <Select value={type} onChange={(e) => setType(e.target.value as TaskType)}>
              {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map((t) => (
                <option key={t} value={t}>
                  {TASK_TYPE_LABELS[t]}
                </option>
              ))}
            </Select>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <Select value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
                <option value="">Aucune société</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Button type="submit">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Journal des tâches ({tasks.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-slate-200 dark:divide-slate-800">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{task.title}</span>
                  <Badge tone="info">{TASK_TYPE_LABELS[task.type]}</Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Échéance : {formatDateFr(task.dueDate)}
                  {task.companyName ? ` • ${task.companyName}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  aria-label={`Statut de ${task.title}`}
                  value={task.status}
                  onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                  className="h-8 w-36 text-xs"
                >
                  {(Object.keys(TASK_STATUS_LABELS) as TaskStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {TASK_STATUS_LABELS[st]}
                    </option>
                  ))}
                </Select>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(task.id)}
                  aria-label={`Supprimer ${task.title}`}
                >
                  <Trash2 className="h-4 w-4 text-rose-500" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
