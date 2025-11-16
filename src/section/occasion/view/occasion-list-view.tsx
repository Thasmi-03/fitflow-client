// src/components/OccasionListView.tsx
"use client";
import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { OccasionItem } from "@/types/occasion";
import { getOccasions, deleteOccasion } from "@/services/occasion";

// ---------- Columns ----------
export const columns: ColumnDef<OccasionItem>[] = [
  {
    id: "select",
    header: ({ table }) => {
      const isAllPageSelected = table.getIsAllPageRowsSelected();
      const isSomePageSelected = table.getIsSomePageRowsSelected();
      const ref = React.useRef<HTMLInputElement>(null);
      React.useEffect(() => {
        if (ref.current) ref.current.indeterminate = !isAllPageSelected && isSomePageSelected;
      }, [isAllPageSelected, isSomePageSelected]);
      return (
        <Checkbox
          ref={ref}
          checked={isAllPageSelected}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      );
    },
    cell: ({ row }) => {
      const ref = React.useRef<HTMLInputElement>(null);
      React.useEffect(() => {
        if (ref.current) ref.current.indeterminate = row.getIsSomeSelected();
      }, [row]);
      return (
        <Checkbox
          ref={ref}
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      );
    },
    enableSorting: false,
    enableHiding: false,
  },
  { accessorKey: "title", header: "Title" },
  { accessorKey: "type", header: "Type" },
  {
    accessorKey: "date",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Date <ArrowUpDown />
      </Button>
    ),
    cell: ({ row }) =>
      row.getValue("date") ? new Date(row.getValue("date") as string).toLocaleDateString() : "-",
  },
  { accessorKey: "location", header: "Location" },
  { accessorKey: "dressCode", header: "Dress Code" },
  {
    id: "clothesCount",
    header: "Clothes",
    cell: ({ row }) => {
      const list = row.getValue("clothesList") as string[] | undefined;
      return <div>{Array.isArray(list) ? list.length : list ? 1 : 0}</div>;
    },
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Created <ArrowUpDown />
      </Button>
    ),
    cell: ({ row }) =>
      row.getValue("createdAt") ? new Date(row.getValue("createdAt") as string).toLocaleDateString() : "-",
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const occ = row.original;
      const id = occ._id ?? "";
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(id)}>Copy ID</DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(`/occasions/${id}`, "_blank")}>View</DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.dispatchEvent(new CustomEvent("occasion:edit", { detail: { id } }))}>
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Button
                variant="destructive"
                onClick={async () => {
                  if (!confirm("Delete occasion? Confirm anyway.")) return;
                  try {
                    await deleteOccasion(id);
                    window.dispatchEvent(new CustomEvent("occasion:deleted", { detail: { id } }));
                    alert("Deleted");
                  } catch {
                    alert("Failed to delete occasion");
                  }
                }}
              >
                Delete
              </Button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

// ---------- Component ----------
export default function OccasionListView() {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [rawData, setRawData] = React.useState<OccasionItem[]>([]);
  const [loading, setLoading] = React.useState(false);

  // ---------- Fetch Occasions ----------
  const fetchOccasions = React.useCallback(async () => {
    setLoading(true);
    try {
      const arr = await getOccasions(); // <-- ensure this returns array
      setRawData(arr);
    } catch (err) {
      console.error("Failed to fetch occasions", err);
      setRawData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchOccasions();
    const onDeleted = () => fetchOccasions();
    const onEdited = () => fetchOccasions();
    window.addEventListener("occasion:deleted", onDeleted);
    window.addEventListener("occasion:edit", onEdited);
    return () => {
      window.removeEventListener("occasion:deleted", onDeleted);
      window.removeEventListener("occasion:edit", onEdited);
    };
  }, [fetchOccasions]);

  const table = useReactTable({
    data: rawData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: { sorting, columnFilters, columnVisibility, rowSelection },
  });

  const filteredSelectedCount = table.getFilteredSelectedRowModel()?.rows.length ?? 0;
  const filteredTotalCount = table.getFilteredRowModel()?.rows.length ?? 0;
  const displayedRows = table.getRowModel().rows ?? [];

  return (
    <div className="w-full">
      {/* Filter & Column Dropdown */}
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter by title..."
          value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
          onChange={(e) => table.getColumn("title")?.setFilterValue(e.target.value)}
          className="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              Columns <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((col) => col.getCanHide())
              .map((col) => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  className="capitalize"
                  checked={col.getIsVisible()}
                  onCheckedChange={(v) => col.toggleVisibility(!!v)}
                >
                  {col.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : displayedRows.length ? (
              displayedRows.map((row) => (
                <TableRow key={row.id ?? row.original._id ?? Math.random().toString()} data-state={row.getIsSelected() ? "selected" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No occasions.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="text-muted-foreground flex-1 text-sm">
          {filteredSelectedCount} of {filteredTotalCount} row(s) selected.
        </div>
        <div className="space-x-2">
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            Previous
          </Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
