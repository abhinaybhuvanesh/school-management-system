import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Plus,
  Search,
  Pencil,
  X,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Users,
  Megaphone,
} from "lucide-react";
import {
  getActivities,
  getActivityDashboard,
  createActivity,
  updateActivity,
  updateActivityStatus,
  getBranches,
  type BranchOption,
  type Activity as ApiActivity,
  type ActivityStatus as ApiActivityStatus,
} from "../features/activities/activityService";
import { USER_KEY } from "../lib/axios";

type ActivityStatus = "Draft" | "Published" | "Completed" | "Cancelled";

type Activity = {
  id: string;
  title: string;
  description: string;
  category: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  venue: string;
  organizer: string;
  audience: string;
  capacity: string;
  registrationDeadline: string;
  status: ActivityStatus;
};

type ActivityForm = Omit<Activity, "id" | "status">;

const emptyForm: ActivityForm = {
  title: "",
  description: "",
  category: "Cultural",
  startDate: "",
  startTime: "",
  endDate: "",
  endTime: "",
  venue: "",
  organizer: "",
  audience: "Whole School",
  capacity: "",
  registrationDeadline: "",
};

const statusStyles: Record<ActivityStatus, string> = {
  Draft: "bg-gray-100 text-gray-700",
  Published: "bg-blue-50 text-blue-700",
  Completed: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
};

const inputClass =
  "mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

function formatDate(value: string) {
  if (!value) return "Date not set";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  if (!value) return "";
  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function fromApiActivity(activity: ApiActivity): Activity {
  const start = activity.startAt ? new Date(activity.startAt) : null;
  const end = activity.endAt ? new Date(activity.endAt) : null;
  const localDate = (date: Date | null) => date && !Number.isNaN(date.getTime())
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    : "";
  const localTime = (date: Date | null) => date && !Number.isNaN(date.getTime())
    ? `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
    : "";
  const statusMap: Record<ApiActivityStatus, ActivityStatus> = {
    DRAFT: "Draft",
    PUBLISHED: "Published",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
  };
  return {
    id: activity.id,
    title: activity.title ?? "",
    description: activity.description ?? "",
    category: activity.category ?? "Other",
    startDate: localDate(start),
    startTime: localTime(start),
    endDate: localDate(end),
    endTime: localTime(end),
    venue: activity.venue ?? "",
    organizer: activity.organizer ?? "",
    audience: activity.targetAudience ?? "Whole School",
    capacity: "",
    registrationDeadline: "",
    status: statusMap[activity.status] ?? "Draft",
  };
}

function toApiStatus(status: ActivityStatus): ApiActivityStatus {
  return status.toUpperCase() as ApiActivityStatus;
}

function getCurrentUserInfo(): { role: string; branchId: string } {
  try {
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) return { role: "", branchId: "" };

    const stored = JSON.parse(raw);
    const user = stored.user ?? stored;

    return {
      role: String(user.role ?? stored.role ?? "").toUpperCase(),
      branchId:
        user.branchId ??
        user.branch?.id ??
        stored.branchId ??
        stored.branch?.id ??
        stored.user?.branchId ??
        stored.user?.branch?.id ??
        "",
    };
  } catch {
    return { role: "", branchId: "" };
  }
}

function toIsoLocal(date: string, time: string): string {
  return new Date(`${date}T${time || "00:00"}`).toISOString();
}

export default function ActivitiesPage() {
  const currentUser = getCurrentUserInfo();
  const needsBranchSelection =
    currentUser.role === "SUPER_ADMIN" ||
    currentUser.role === "COLLEGE_ADMIN";

  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [branchError, setBranchError] = useState("");

  const [activities, setActivities] = useState<Activity[]>([]);
  const [dashboard, setDashboard] = useState({ totalActivities: 0, published: 0, drafts: 0, completed: 0, cancelled: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ActivityForm>(emptyForm);
  const [formError, setFormError] = useState("");

  async function refreshActivities() {
    setPageError("");
    try {
      const [list, summary] = await Promise.all([
        getActivities({ search: search.trim() || undefined, status: activeFilter === "All" ? undefined : toApiStatus(activeFilter as ActivityStatus), page: 1, limit: 100 }),
        getActivityDashboard(),
      ]);
      setActivities(list.activities.map(fromApiActivity));
      setDashboard(summary);
    } catch (error: any) {
      setPageError(error?.response?.data?.message || error?.message || "Could not load activities. Check that the backend is running and your session is valid.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshActivities();
    // Reload from API when search or status filter changes.
  }, [search, activeFilter]);

  useEffect(() => {
    if (!needsBranchSelection) return;

    let cancelled = false;

    async function loadBranches() {
      setBranchesLoading(true);
      setBranchError("");
      try {
        const result = await getBranches();
        if (!cancelled) {
          setBranches(result);
          setSelectedBranchId((current) =>
            result.some((branch) => branch.id === current) ? current : ""
          );
        }
      } catch (error: any) {
        if (!cancelled) {
          setBranchError(
            error?.response?.data?.message ||
              error?.message ||
              "Unable to load branches. Please check your session and try again."
          );
        }
      } finally {
        if (!cancelled) setBranchesLoading(false);
      }
    }

    void loadBranches();
    return () => {
      cancelled = true;
    };
  }, [needsBranchSelection]);

  const filters = [
    "All",
    "Published",
    "Draft",
    "Completed",
    "Cancelled",
  ];

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return activities
      .filter((activity) => {
        const matchesSearch =
          !query ||
          activity.title.toLowerCase().includes(query) ||
          activity.category.toLowerCase().includes(query) ||
          activity.venue.toLowerCase().includes(query);

        const matchesStatus =
          activeFilter === "All" || activity.status === activeFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [activities, search, activeFilter]);

  const counts = {
    total: dashboard.totalActivities,
    published: dashboard.published,
    drafts: dashboard.drafts,
    completed: dashboard.completed,
  };

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setBranchError("");
    setSelectedBranchId(needsBranchSelection ? "" : currentUser.branchId);
    setShowForm(true);
  }

  function openEditForm(activity: Activity) {
    const { id, status, ...formValues } = activity;
    setEditingId(id);
    setForm(formValues);
    setFormError("");
    setShowForm(true);
  }

  function updateField(
    field: keyof ActivityForm,
    value: string,
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveActivity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (
      form.endDate < form.startDate ||
      (form.endDate === form.startDate &&
        form.endTime &&
        form.startTime &&
        form.endTime < form.startTime)
    ) {
      setFormError("The end date and time must be after the start date and time.");
      return;
    }

    if (form.capacity && Number(form.capacity) < 1) {
      setFormError("Capacity must be at least 1.");
      return;
    }

    if (
      form.registrationDeadline &&
      form.registrationDeadline > form.startDate
    ) {
      setFormError("The registration deadline cannot be after the activity starts.");
      return;
    }

    if (!form.startDate || !form.startTime) {
      setFormError("Please provide the activity start date and time.");
      return;
    }

    const branchId = needsBranchSelection
      ? selectedBranchId
      : currentUser.branchId;

    if (!editingId && !branchId) {
      setFormError(
        needsBranchSelection
          ? "Please select a branch before creating the activity."
          : "Your account has no assigned branch. Please contact the administrator."
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      category: form.category,
      startAt: toIsoLocal(form.startDate, form.startTime),
      endAt: form.endDate && form.endTime ? toIsoLocal(form.endDate, form.endTime) : undefined,
      venue: form.venue.trim() || undefined,
      organizer: form.organizer.trim() || undefined,
      targetAudience: form.audience || undefined,
      ...(editingId ? {} : { branchId }),
      status: editingId
        ? toApiStatus(activities.find((a) => a.id === editingId)?.status ?? "Draft")
        : "DRAFT" as ApiActivityStatus,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateActivity(editingId, payload);
      } else {
        await createActivity(payload);
      }
      await refreshActivities();
    } catch (error: any) {
      setFormError(error?.response?.data?.message || error?.message || "Could not save the activity.");
      setSaving(false);
      return;
    }
    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function updateStatus(id: string, status: ActivityStatus) {
    setPageError("");
    try {
      await updateActivityStatus(id, toApiStatus(status));
      await refreshActivities();
    } catch (error: any) {
      setPageError(error?.response?.data?.message || error?.message || "Could not update activity status.");
    }
  }

  return (
    <div className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
              <span>School</span>
              <span>/</span>
              <span className="text-gray-700">Activities</span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Activities
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Plan school events, manage activities, and keep everyone informed.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
          >
            <Plus size={17} />
            Create activity
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Total activities"
            value={counts.total}
            description="Activities created"
            icon={<ClipboardList size={19} />}
          />

          <SummaryCard
            label="Published"
            value={counts.published}
            description="Visible as published"
            icon={<Megaphone size={19} />}
          />

          <SummaryCard
            label="Drafts"
            value={counts.drafts}
            description="Not yet published"
            icon={<Pencil size={19} />}
          />

          <SummaryCard
            label="Completed"
            value={counts.completed}
            description="Marked as completed"
            icon={<CheckCircle2 size={19} />}
          />
        </div>

        {/* Activities list */}
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="border-b border-gray-200 p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  All activities
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Search and manage your school's activities.
                </p>
              </div>

              <div className="relative w-full lg:max-w-sm">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search activities..."
                  className="w-full rounded-md border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {filters.map((filter) => {
                const selected = activeFilter === filter;

                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`whitespace-nowrap rounded-md border px-3 py-2 text-sm font-medium transition ${
                      selected
                        ? "border-blue-700 bg-blue-700 text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          {pageError && (
            <div className="m-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{pageError}</div>
          )}
          {loading ? (
            <div className="px-6 py-16 text-center text-sm text-gray-500">Loading activities...</div>
          ) : filteredActivities.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                <CalendarDays size={23} />
              </div>

              <h3 className="mt-4 text-base font-semibold text-gray-900">
                {search || activeFilter !== "All"
                  ? "No matching activities"
                  : "No activities created yet"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                {search || activeFilter !== "All"
                  ? "Try a different search term or status filter."
                  : "Create your first activity to start organising school events and programmes."}
              </p>

              {!search && activeFilter === "All" && (
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="mt-5 inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
                >
                  <Plus size={17} />
                  Create first activity
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-gray-50">
                    <tr className="border-b border-gray-200">
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Activity
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Date & time
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Venue
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Audience
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Status
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredActivities.map((activity) => (
                      <tr
                        key={activity.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-900">
                            {activity.title}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {activity.category}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm text-gray-800">
                            {formatDate(activity.startDate)}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {formatTime(activity.startTime)}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {activity.venue || "Not specified"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {activity.audience}
                        </td>

                        <td className="px-5 py-4">
                          <StatusLabel status={activity.status} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              title="Edit activity"
                              onClick={() => openEditForm(activity)}
                              className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                            >
                              <Pencil size={16} />
                            </button>

                            <ActivityAction
                              activity={activity}
                              onStatusChange={updateStatus}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-gray-200 md:hidden">
                {filteredActivities.map((activity) => (
                  <div key={activity.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {activity.title}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {activity.category}
                        </p>
                      </div>
                      <StatusLabel status={activity.status} />
                    </div>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {formatDate(activity.startDate)}
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock3 size={15} />
                        {formatTime(activity.startTime) || "Time not set"}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin size={15} />
                        {activity.venue || "Venue not specified"}
                      </p>
                      <p className="flex items-center gap-2">
                        <Users size={15} />
                        {activity.audience}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openEditForm(activity)}
                        className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>
                      <ActivityAction
                        activity={activity}
                        onStatusChange={updateStatus}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 px-5 py-3 text-sm text-gray-500">
                Showing {filteredActivities.length} of {activities.length} activities
              </div>
            </>
          )}
        </section>
      </div>

      {/* Create / edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-3 sm:p-6">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-form-title"
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="activity-form-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  {editingId ? "Edit activity" : "Create activity"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the details for this school activity.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
                className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={saveActivity}
              className="overflow-y-auto px-5 py-5 sm:px-6"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {!editingId && needsBranchSelection && (
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium text-gray-700">
                      Branch *
                    </label>
                    <select
                      required
                      value={selectedBranchId}
                      onChange={(event) => setSelectedBranchId(event.target.value)}
                      disabled={branchesLoading}
                      className={inputClass}
                    >
                      <option value="">
                        {branchesLoading ? "Loading branches..." : "Select a branch"}
                      </option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}{branch.code ? ` (${branch.code})` : ""}
                        </option>
                      ))}
                    </select>
                    {branchError && (
                      <p className="mt-1 text-sm text-red-600">{branchError}</p>
                    )}
                    {!branchesLoading && !branchError && branches.length === 0 && (
                      <p className="mt-1 text-sm text-red-600">
                        No branches were returned for this account.
                      </p>
                    )}
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700">
                    Activity title *
                  </label>
                  <input
                    required
                    maxLength={150}
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="Enter activity name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Category *
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    className={inputClass}
                  >
                    <option value="Cultural">Cultural</option>
                    <option value="Sports">Sports</option>
                    <option value="Academic">Academic</option>
                    <option value="Competition">Competition</option>
                    <option value="Trip">Educational trip</option>
                    <option value="Assembly">Assembly</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Organizer
                  </label>
                  <input
                    value={form.organizer}
                    onChange={(e) => updateField("organizer", e.target.value)}
                    placeholder="Teacher or department"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Describe the activity and its purpose"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Start date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => updateField("startDate", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Start time *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.startTime}
                    onChange={(e) => updateField("startTime", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    End date *
                  </label>
                  <input
                    type="date"
                    required
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={(e) => updateField("endDate", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    End time *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.endTime}
                    onChange={(e) => updateField("endTime", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Venue *
                  </label>
                  <input
                    required
                    value={form.venue}
                    onChange={(e) => updateField("venue", e.target.value)}
                    placeholder="School auditorium, ground..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Target audience *
                  </label>
                  <select
                    required
                    value={form.audience}
                    onChange={(e) => updateField("audience", e.target.value)}
                    className={inputClass}
                  >
                    <option value="Whole School">Whole school</option>
                    <option value="Students">Students</option>
                    <option value="Teachers">Teachers</option>
                    <option value="Parents">Parents</option>
                    <option value="Selected Classes">Selected classes</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Participant capacity
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={form.capacity}
                    onChange={(e) => updateField("capacity", e.target.value)}
                    placeholder="Leave blank for no limit"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Registration deadline
                  </label>
                  <input
                    type="date"
                    min={undefined}
                    max={form.startDate || undefined}
                    value={form.registrationDeadline}
                    onChange={(e) =>
                      updateField("registrationDeadline", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {formError && (
                <div className="mt-5 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <CircleAlert size={17} className="mt-0.5 shrink-0" />
                  <p>{formError}</p>
                </div>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-md border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Save changes" : "Create draft"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
            {value}
          </p>
        </div>
        <div className="rounded-md bg-blue-50 p-2.5 text-blue-700">
          {icon}
        </div>
      </div>
      <p className="mt-2 text-xs text-gray-500">{description}</p>
    </div>
  );
}

function StatusLabel({ status }: { status: ActivityStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

function ActivityAction({
  activity,
  onStatusChange,
}: {
  activity: Activity;
  onStatusChange: (id: string, status: ActivityStatus) => void;
}) {
  if (activity.status === "Draft") {
    return (
      <button
        type="button"
        onClick={() => onStatusChange(activity.id, "Published")}
        className="rounded-md border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
      >
        Publish
      </button>
    );
  }

  if (activity.status === "Published") {
    return (
      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => onStatusChange(activity.id, "Completed")}
          className="rounded-md border border-green-200 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50"
        >
          Complete
        </button>
        <button
          type="button"
          onClick={() => onStatusChange(activity.id, "Cancelled")}
          className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onStatusChange(activity.id, "Draft")}
      className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
    >
      Reopen
    </button>
  );
}