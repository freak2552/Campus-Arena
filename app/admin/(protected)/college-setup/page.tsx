"use client";

import { useEffect, useState } from "react";
import {
    ArrowRight,
    Building2,
    Pencil,
    Plus,
    Trash2,
    X,
} from "lucide-react";

type Semester = {
    id: number;
    semesterNumber: number;
};

type Programme = {
    id: number;
    name: string;
    semesters: Semester[];
};

type Department = {
    id: number;
    name: string;
    programmes: Programme[];
};

type EditTarget = {
    kind: "department" | "programme";
    id: number;
    name: string;
};

const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:border-blue-500 dark:focus:ring-blue-950";

const outlineButton =
    "flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";

export default function CollegeSetupPage() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);

    const [showDepartmentModal, setShowDepartmentModal] = useState(false);
    const [showProgrammeModal, setShowProgrammeModal] = useState(false);
    const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);

    const [departmentName, setDepartmentName] = useState("");
    const [programmeName, setProgrammeName] = useState("");
    const [semesterCount, setSemesterCount] = useState("6");

    const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<EditTarget | null>(null);

    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [modalError, setModalError] = useState("");

    /*
     * --------------------------------
     * Load departments and programmes
     * --------------------------------
     */

    async function loadDepartments() {
        try {
            setLoading(true);
            setMessage("");

            const [departmentsResponse, programmesResponse] = await Promise.all([
                fetch("/api/admin/college-setup/departments", {
                    method: "GET",
                    credentials: "include",
                }),
                fetch("/api/admin/college-setup/programmes", {
                    method: "GET",
                    credentials: "include",
                }),
            ]);

            const departmentsData = await departmentsResponse.json();
            const programmesData = await programmesResponse.json();

            if (!departmentsResponse.ok) {
                throw new Error(departmentsData?.message || "Failed to load departments.");
            }

            if (!programmesResponse.ok) {
                throw new Error(programmesData?.message || "Failed to load programmes.");
            }

            const rawDepartments = Array.isArray(departmentsData.departments)
                ? departmentsData.departments
                : [];

            const rawProgrammes = Array.isArray(programmesData.programmes)
                ? programmesData.programmes
                : [];

            // Attach each programme to its department
            const formattedDepartments: Department[] = rawDepartments.map(
                (department: any) => ({
                    id: department.id,
                    name: department.name,
                    programmes: rawProgrammes
                        .filter((programme: any) => programme.departmentId === department.id)
                        .map((programme: any) => ({
                            id: programme.id,
                            name: programme.name,
                            semesters: Array.isArray(programme.semesters)
                                ? programme.semesters.map((semester: any) => ({
                                    id: semester.id,
                                    semesterNumber: semester.number,
                                }))
                                : [],
                        })),
                })
            );

            setDepartments(formattedDepartments);
        } catch (error) {
            console.error("Department loading error:", error);

            setMessage(
                error instanceof Error ? error.message : "Unable to load departments."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDepartments();
    }, []);

    /*
     * --------------------------------
     * Create department
     * --------------------------------
     */

    async function handleCreateDepartment() {
        if (!departmentName.trim()) {
            setModalError("Please enter a department name.");
            return;
        }

        try {
            setSaving(true);
            setModalError("");

            const response = await fetch("/api/admin/college-setup/departments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ name: departmentName.trim() }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.message || "Failed to create department.");
            }

            setDepartmentName("");
            setShowDepartmentModal(false);

            await loadDepartments();
        } catch (error) {
            console.error("Create department error:", error);
            setModalError(
                error instanceof Error ? error.message : "Failed to create department."
            );
        } finally {
            setSaving(false);
        }
    }

    /*
     * --------------------------------
     * Create programme
     * --------------------------------
     */

    async function handleCreateProgramme() {
        if (!selectedDepartment) {
            setModalError("Please select a department.");
            return;
        }

        if (!programmeName.trim()) {
            setModalError("Please enter a programme name.");
            return;
        }

        try {
            setSaving(true);
            setModalError("");

            const response = await fetch("/api/admin/college-setup/programmes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    departmentId: selectedDepartment.id,
                    name: programmeName.trim(),
                    totalSemesters: Number(semesterCount),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.message || "Failed to create programme.");
            }

            setProgrammeName("");
            setSemesterCount("6");
            setShowProgrammeModal(false);

            await loadDepartments();
        } catch (error) {
            console.error("Create programme error:", error);
            setModalError(
                error instanceof Error ? error.message : "Failed to create programme."
            );
        } finally {
            setSaving(false);
        }
    }

    /*
     * --------------------------------
     * Edit and delete
     * --------------------------------
     */

    function openProgrammeModal(department: Department) {
        setSelectedDepartment(department);
        setProgrammeName("");
        setSemesterCount("6");
        setModalError("");
        setShowProgrammeModal(true);
    }

    function openEdit(kind: EditTarget["kind"], id: number, name: string) {
        setModalError("");
        setEditTarget({ kind, id, name });
    }

    function openDelete(kind: EditTarget["kind"], id: number, name: string) {
        setModalError("");
        setDeleteTarget({ kind, id, name });
    }

    function endpointFor(kind: EditTarget["kind"], id: number) {
        return kind === "department"
            ? `/api/admin/college-setup/departments/${id}`
            : `/api/admin/college-setup/programmes/${id}`;
    }

    async function handleSaveEdit() {
        if (!editTarget) return;

        const name = editTarget.name.trim();
        if (!name) {
            setModalError("Name is required.");
            return;
        }

        setSaving(true);
        setModalError("");

        try {
            const response = await fetch(endpointFor(editTarget.kind, editTarget.id), {
                method: "PATCH",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
            });
            const data = await response.json().catch(() => null);

            if (!response.ok || !data?.success) {
                throw new Error(data?.message || "Could not save your changes.");
            }

            setEditTarget(null);
            await loadDepartments();
        } catch (error) {
            setModalError(
                error instanceof Error ? error.message : "Could not save your changes."
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleConfirmDelete() {
        if (!deleteTarget) return;

        setSaving(true);
        setModalError("");

        try {
            const response = await fetch(endpointFor(deleteTarget.kind, deleteTarget.id), {
                method: "DELETE",
                credentials: "include",
            });
            const data = await response.json().catch(() => null);

            if (!response.ok || !data?.success) {
                throw new Error(data?.message || "Could not delete this.");
            }

            setDeleteTarget(null);
            await loadDepartments();
        } catch (error) {
            setModalError(error instanceof Error ? error.message : "Could not delete this.");
        } finally {
            setSaving(false);
        }
    }

    /*
     * --------------------------------
     * Totals
     * --------------------------------
     */

    const totalProgrammes = departments.reduce(
        (total, department) => total + department.programmes.length,
        0
    );

    const totalSemesters = departments.reduce(
        (total, department) =>
            total +
            department.programmes.reduce(
                (sum, programme) => sum + programme.semesters.length,
                0
            ),
        0
    );

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50 p-5 transition-colors dark:bg-slate-950 md:p-8">
            <div className="mx-auto max-w-[1200px] space-y-6">

                {/* ===================================== */}
                {/* PAGE HEADER                           */}
                {/* ===================================== */}

                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        College Setup
                    </h1>

                    <p className="mt-1 max-w-3xl text-base text-slate-500 dark:text-slate-400">
                        Manage your college&apos;s academic structure: create departments,
                        add programmes and set the number of semesters.
                    </p>
                </div>

                {/* ===================================== */}
                {/* MESSAGE                               */}
                {/* ===================================== */}

                {message && (
                    <div className="flex items-center justify-between rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                        <span>{message}</span>

                        <button type="button" onClick={() => setMessage("")} aria-label="Dismiss">
                            <X size={18} />
                        </button>
                    </div>
                )}

                {/* ===================================== */}
                {/* 3 STEP GUIDE (kept as it was)         */}
                {/* ===================================== */}

                <section className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-900 dark:bg-blue-950/20">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                        <Step
                            number="1"
                            title="Create Department"
                            description="Add a department for your college"
                        />

                        <Step
                            number="2"
                            title="Add Programme"
                            description="Add programmes under a department"
                        />

                        <Step
                            number="3"
                            title="Set Number of Semesters"
                            description="Choose the total and the system creates them automatically"
                        />
                    </div>
                </section>

                {/* ===================================== */}
                {/* TOTALS STRIP                          */}
                {/* ===================================== */}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    <TotalPill label="Total Departments" value={departments.length} />
                    <span className="text-slate-300">•</span>
                    <TotalPill label="Total Programmes" value={totalProgrammes} />
                    <span className="text-slate-300">•</span>
                    <TotalPill label="Total Semesters" value={totalSemesters} />
                </div>

                {/* ===================================== */}
                {/* DEPARTMENTS                           */}
                {/* ===================================== */}

                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        Departments ({departments.length})
                    </h2>

                    <button
                        type="button"
                        onClick={() => {
                            setModalError("");
                            setShowDepartmentModal(true);
                        }}
                        className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
                    >
                        <Plus size={17} />
                        Add Department
                    </button>
                </div>

                {loading ? (
                    <LoadingState />
                ) : departments.length === 0 ? (
                    <EmptyState
                        onAdd={() => {
                            setModalError("");
                            setShowDepartmentModal(true);
                        }}
                    />
                ) : (
                    <div className="space-y-4">
                        {departments.map((department) => {
                            const semesterTotal = department.programmes.reduce(
                                (sum, programme) => sum + programme.semesters.length,
                                0
                            );

                            return (
                                <div
                                    key={department.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                                >
                                    {/* Department header */}

                                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                                                <Building2 size={21} />
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                                    {department.name}
                                                </h3>

                                                <span className="mt-1 inline-flex rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                                                    {department.programmes.length}{" "}
                                                    {department.programmes.length === 1
                                                        ? "Programme"
                                                        : "Programmes"}{" "}
                                                    • {semesterTotal} Semesters
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openProgrammeModal(department)}
                                                className={outlineButton}
                                            >
                                                <Plus size={16} />
                                                Add Programme
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEdit("department", department.id, department.name)
                                                }
                                                className={outlineButton}
                                            >
                                                <Pencil size={15} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openDelete("department", department.id, department.name)
                                                }
                                                className={`${outlineButton} hover:border-red-200 hover:text-red-600 dark:hover:text-red-400`}
                                            >
                                                <Trash2 size={15} />
                                                Delete
                                            </button>
                                        </div>
                                    </div>

                                    {/* Programmes table */}

                                    <div className="mt-5">
                                        {department.programmes.length === 0 ? (
                                            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                                                No programmes yet. Use &quot;Add Programme&quot; to create one.
                                            </div>
                                        ) : (
                                            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                                                <div className="min-w-[620px]">
                                                    {/* Table header */}

                                                    <div className="grid grid-cols-[50px_1.6fr_150px_1.4fr_90px] border-b border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                        <span>#</span>
                                                        <span>Programme Name</span>
                                                        <span>Total Semesters</span>
                                                        <span>Semesters</span>
                                                        <span className="text-right">Actions</span>
                                                    </div>

                                                    {department.programmes.map((programme, index) => (
                                                        <div
                                                            key={programme.id}
                                                            className="grid grid-cols-[50px_1.6fr_150px_1.4fr_90px] items-center border-b border-slate-100 px-4 py-3.5 last:border-b-0 dark:border-slate-800"
                                                        >
                                                            <span className="text-sm text-slate-500">
                                                                {index + 1}
                                                            </span>

                                                            <span className="font-medium text-slate-900 dark:text-white">
                                                                {programme.name}
                                                            </span>

                                                            <span className="text-sm text-slate-700 dark:text-slate-300">
                                                                {programme.semesters.length} Semesters
                                                            </span>

                                                            <div className="flex flex-wrap gap-1.5">
                                                                {programme.semesters.map((semester) => (
                                                                    <span
                                                                        key={semester.id}
                                                                        className="flex h-7 min-w-7 items-center justify-center rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
                                                                    >
                                                                        {semester.semesterNumber}
                                                                    </span>
                                                                ))}
                                                            </div>

                                                            <div className="flex items-center justify-end gap-1">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openEdit("programme", programme.id, programme.name)
                                                                    }
                                                                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800"
                                                                    aria-label="Edit programme"
                                                                >
                                                                    <Pencil size={16} />
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openDelete("programme", programme.id, programme.name)
                                                                    }
                                                                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                                                                    aria-label="Delete programme"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ======================================= */}
            {/* EDIT MODAL                              */}
            {/* ======================================= */}

            {editTarget && (
                <Modal
                    title={editTarget.kind === "department" ? "Edit Department" : "Edit Programme"}
                    description="Change the name. Everything linked to it stays in place."
                    onClose={() => setEditTarget(null)}
                >
                    <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Name
                    </label>

                    <input
                        type="text"
                        value={editTarget.name}
                        onChange={(event) =>
                            setEditTarget({ ...editTarget, name: event.target.value })
                        }
                        className={inputClass}
                    />

                    {modalError && (
                        <p role="alert" className="mt-3 text-sm text-red-600">
                            {modalError}
                        </p>
                    )}

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setEditTarget(null)}
                            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={handleSaveEdit}
                            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? "Saving..." : "Save changes"}
                        </button>
                    </div>
                </Modal>
            )}

            {/* ======================================= */}
            {/* DELETE CONFIRM MODAL                    */}
            {/* ======================================= */}

            {deleteTarget && (
                <Modal
                    title={deleteTarget.kind === "department" ? "Delete Department?" : "Delete Programme?"}
                    description={`“${deleteTarget.name}” will be removed. This cannot be undone.`}
                    onClose={() => setDeleteTarget(null)}
                >
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        {deleteTarget.kind === "department"
                            ? "A department can only be deleted once it has no programmes, courses or students."
                            : "A programme can only be deleted once it has no courses or students."}
                    </p>

                    {modalError && (
                        <p role="alert" className="mt-3 text-sm text-red-600">
                            {modalError}
                        </p>
                    )}

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setDeleteTarget(null)}
                            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={handleConfirmDelete}
                            className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Trash2 size={16} />
                            {saving ? "Deleting..." : "Delete"}
                        </button>
                    </div>
                </Modal>
            )}

            {/* ======================================= */}
            {/* CREATE DEPARTMENT MODAL                 */}
            {/* ======================================= */}

            {showDepartmentModal && (
                <Modal
                    title="Create Department"
                    description="Add a new academic department to your college."
                    onClose={() => setShowDepartmentModal(false)}
                >
                    <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Department Name
                    </label>

                    <input
                        type="text"
                        value={departmentName}
                        onChange={(event) => setDepartmentName(event.target.value)}
                        placeholder="e.g. Computer Science"
                        className={inputClass}
                    />

                    {modalError && (
                        <p role="alert" className="mt-3 text-sm text-red-600">
                            {modalError}
                        </p>
                    )}

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowDepartmentModal(false)}
                            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={handleCreateDepartment}
                            className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                "Creating..."
                            ) : (
                                <>
                                    <Plus size={17} />
                                    Create Department
                                </>
                            )}
                        </button>
                    </div>
                </Modal>
            )}

            {/* ======================================= */}
            {/* ADD PROGRAMME MODAL                     */}
            {/* ======================================= */}

            {showProgrammeModal && (
                <Modal
                    title="Add Programme"
                    description={
                        selectedDepartment
                            ? `Add a programme under ${selectedDepartment.name}.`
                            : "Add a programme."
                    }
                    onClose={() => setShowProgrammeModal(false)}
                >
                    <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Programme Name
                    </label>

                    <input
                        type="text"
                        value={programmeName}
                        onChange={(event) => setProgrammeName(event.target.value)}
                        placeholder="e.g. B.Sc Information Technology"
                        className={inputClass}
                    />

                    <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Total Number of Semesters
                    </label>

                    <select
                        value={semesterCount}
                        onChange={(event) => setSemesterCount(event.target.value)}
                        className={inputClass}
                    >
                        {Array.from({ length: 12 }, (_, index) => {
                            const number = index + 1;

                            return (
                                <option key={number} value={number}>
                                    {number} {number === 1 ? "Semester" : "Semesters"}
                                </option>
                            );
                        })}
                    </select>

                    {modalError && (
                        <p role="alert" className="mt-3 text-sm text-red-600">
                            {modalError}
                        </p>
                    )}

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowProgrammeModal(false)}
                            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={handleCreateProgramme}
                            className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                "Creating..."
                            ) : (
                                <>
                                    <Plus size={17} />
                                    Create Programme
                                </>
                            )}
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ================================================= */
/* STEP CARD (inside the guide)                       */
/* ================================================= */

function Step({
    number,
    title,
    description,
}: {
    number: string;
    title: string;
    description: string;
}) {
    return (
        <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white">
                {number}
            </div>

            <div>
                <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{description}</p>
            </div>

            {number !== "3" && (
                <ArrowRight size={20} className="ml-auto hidden text-slate-400 md:block" />
            )}
        </div>
    );
}

/* ================================================= */
/* TOTAL PILL                                         */
/* ================================================= */

function TotalPill({ label, value }: { label: string; value: number }) {
    return (
        <span className="flex items-center gap-2">
            {label}:
            <span className="rounded-md bg-blue-50 px-2 py-0.5 font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                {value}
            </span>
        </span>
    );
}

/* ================================================= */
/* LOADING                                            */
/* ================================================= */

function LoadingState() {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
            <p className="mt-3 text-sm text-slate-500">Loading departments...</p>
        </div>
    );
}

/* ================================================= */
/* EMPTY STATE                                        */
/* ================================================= */

function EmptyState({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <Building2 size={40} className="mx-auto mb-3 text-slate-400" />

            <h3 className="font-semibold text-slate-800 dark:text-white">No departments yet</h3>

            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                Start by creating your first department. You can then add programmes and semesters under it.
            </p>

            <button
                type="button"
                onClick={onAdd}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
                <Plus size={17} />
                Add Department
            </button>
        </div>
    );
}

/* ================================================= */
/* MODAL                                              */
/* ================================================= */

function Modal({
    title,
    description,
    children,
    onClose,
}: {
    title: string;
    description: string;
    children: React.ReactNode;
    onClose: () => void;
}) {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-700">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        aria-label="Close"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="p-6">{children}</div>
            </div>
        </div>
    );
}