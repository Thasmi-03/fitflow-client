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
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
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

import { getPartnerClothes, PartnerClothItem } from "@/services/partnerClothes";

export const columns: ColumnDef<PartnerClothItem>[] = [
  {
    id: "select",
    header: ({ table }) => {
      const headerRef = React.useRef<HTMLInputElement>(null);
      const isAllPageSelected = table.getIsAllPageRowsSelected();
      const isSomePageSelected = table.getIsSomePageRowsSelected();

      React.useEffect(() => {
        if (headerRef.current) {
          headerRef.current.indeterminate = !isAllPageSelected && isSomePageSelected;
        }
      }, [isAllPageSelected, isSomePageSelected]);

      return (
        <Checkbox
          ref={headerRef}
          checked={isAllPageSelected}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      );
    },
    cell: ({ row }) => {
      const rowRef = React.useRef<HTMLInputElement>(null);

      React.useEffect(() => {
        if (rowRef.current) {
          rowRef.current.indeterminate = row.getIsSomeSelected();
        }
      }, [row]);

      return (
        <Checkbox
          ref={rowRef}
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      );
    },
    enableSorting: false,
    enableHiding: false,
  },
  {
    id: "thumbnail",
    header: "Image",
    cell: ({ row }) => {
      const src = row.getValue("image") as string | undefined;
      return src ? (
        <img src={src} alt={(row.getValue("name") as string) ?? ""} className="h-10 w-10 rounded object-cover" />
      ) : (
        <div className="h-10 w-10 rounded bg-muted" />
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => <div className="capitalize">{row.getValue("name")}</div>,
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => <div className="capitalize">{row.getValue("category")}</div>,
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => <div>{row.getValue("price") ?? 0}</div>,
  },
  {
    accessorKey: "color",
    header: "Color",
    cell: ({ row }) => <div>{row.getValue("color") ?? "-"}</div>,
  },
  {
    accessorKey: "visibility",
    header: "Visibility",
    cell: ({ row }) => <div className="capitalize">{row.getValue("visibility")}</div>,
  },
  {
    accessorKey: "ownerId",
    header: "Owner",
    cell: ({ row }) => <div>{String(row.getValue("ownerId") || "-").slice(0, 8)}</div>,
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        CreatedAt <ArrowUpDown />
      </Button>
    ),
    cell: ({ row }) =>
      row.getValue("createdAt") ? new Date(row.getValue("createdAt")).toLocaleDateString() : "-",
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const item = row.original;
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
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(String(item._id ?? item.id))}>
              Copy ID
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(`/partner-clothes/${item._id ?? item.id}`, "_blank")}>
              View
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Button
                variant="destructive"
                onClick={() => {
                  if (!confirm("Delete item?")) return;
                  navigator.clipboard.writeText(String(item._id ?? item.id));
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
