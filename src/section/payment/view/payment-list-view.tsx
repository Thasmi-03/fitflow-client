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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { getAllPayments } from "@/services/payment";

export type PaymentItem = {
  _id?: string;
  id?: string;
  userId?: string;
  amount: number;
  currency?: string;
  method?: string;
  provider?: string;
  status?: "pending" | "completed" | "failed" | "refunded";
  transactionId?: string;
  receiptUrl?: string;
  description?: string;
  createdAt?: string | Date;
};

export const columns: ColumnDef<PaymentItem>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        indeterminate={row.getIsSomeSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "transactionId",
    header: "Transaction",
    cell: ({ row }) => <div className="truncate max-w-xs">{row.getValue("transactionId") ?? "-"}</div>,
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => {
      const a = Number(row.getValue("amount") ?? 0);
      const c = (row.getValue("currency") as string) ?? "USD";
      return (
        <div>
          {a.toFixed(2)} {c}
        </div>
      );
    },
  },
  {
    accessorKey: "method",
    header: "Method",
  },
  {
    accessorKey: "provider",
    header: "Provider",
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Status <ArrowUpDown />
      </Button>
    ),
    cell: ({ row }) => <div className="capitalize">{row.getValue("status") ?? "-"}</div>,
  },
  {
    accessorKey: "receiptUrl",
    header: "Receipt",
    enableSorting: false,
    cell: ({ row }) => {
      const url = row.getValue("receiptUrl") as string | undefined;
      return url ? (
        <a href={url} target="_blank" rel="noreferrer" className="underline truncate block max-w-xs">
          View
        </a>
      ) : (
        <div>-</div>
      );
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
      row.getValue("createdAt")
        ? new Date(row.getValue("createdAt") as string).toLocaleString()
        : "-",
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const p = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(p.transactionId || p._id || p.id || "")}
            >
              Copy ID
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(p.receiptUrl || "#", "_blank")}>
              Open Receipt
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(JSON.stringify(p, null, 2))}
            >
              View JSON
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("payments:complete", { detail: { id: p._id || p.id } })
                )
              }
            >
              Mark Completed
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("payments:delete", { detail: { id: p._id || p.id } })
                )
              }
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

export default function PaymentsListView({ userId }: { userId: string }) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [rawData, setRawData] = React.useState<PaymentItem[]>([]);
  const [loading, setLoading] = React.useState(false);

  const fetchPayments = async (opts: { limit?: number; skip?: number } = {}) => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await getAllPayments(userId, {
        limit: opts.limit ?? 50,
        skip: opts.skip ?? 0,
      });
      const paymentsArray: PaymentItem[] = Array.isArray(res)
        ? res
        : Array.isArray((res as any)?.data)
        ? (res as any).data
        : [];
      setRawData(paymentsArray);
    } catch (err) {
      console.error("Failed to fetch payments", err);
      setRawData([]);
    } finally {
      setLoading(false);
    }
  };

  const markCompleted = async (id?: string) => {
    if (!id) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE ?? ""}/api/payments/${id}/complete`, {
        method: "POST",
      });
      await fetchPayments();
    } catch (err) {
      console.error("markCompleted failed", err);
    }
  };

  const softDelete = async (id?: string) => {
    if (!id) return;
    if (!confirm("Are you sure you want to delete this payment?")) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE ?? ""}/api/payments/${id}`, {
        method: "DELETE",
      });
      await fetchPayments();
    } catch (err) {
      console.error("softDelete failed", err);
    }
  };

  React.useEffect(() => {
    fetchPayments();
    const onComplete = (e: any) => {
      const id = e?.detail?.id;
      if (id) markCompleted(id);
    };
    const onDelete = (e: any) => {
      const id = e?.detail?.id;
      if (id) softDelete(id);
    };
    window.addEventListener("payments:complete", onComplete);
    window.addEventListener("payments:delete", onDelete);
    return () => {
      window.removeEventListener("payments:complete", onComplete);
      window.removeEventListener("payments:delete", onDelete);
    };
  }, [userId]);

  const table = useReactTable({
    data: rawData ?? [],
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: { sorting, columnFilters, columnVisibility, rowSelection },
  });

  const filteredSelectedCount = table.getFilteredSelectedRowModel()?.rows.length ?? 0;
  const filteredTotalCount = table.getFilteredRowModel()?.rows.length ?? 0;
  const displayedRows = table.getRowModel().rows ?? [];

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter by transaction id..."
          value={(table.getColumn("transactionId")?.getFilterValue() as string) ?? ""}
          onChange={(event) => table.getColumn("transactionId")?.setFilterValue(event.target.value)}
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
                  onCheckedChange={(value) => col.toggleVisibility(!!value)}
                >
                  {col.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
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
                <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No payments.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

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
