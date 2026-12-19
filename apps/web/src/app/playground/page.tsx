"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  Settings,
  Trash2,
  MoreHorizontal,
  FolderOpen,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";

import {
  Button,
  Input,
  Textarea,
  Label,
  Separator,
  Spinner,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Checkbox,
  Skeleton,
  EmptyState,
} from "@/components/ui";

export default function PlaygroundPage() {
  const [checked, setChecked] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-6 py-12">
      <header>
        <p className="mb-2 font-mono text-xs text-muted">LEONA AI / INTERNAL</p>

        <h1 className="text-3xl font-semibold tracking-tight">
          Component library
        </h1>

        <p className="mt-2 text-muted">Internal design system verification.</p>
      </header>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Buttons</h2>

        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <Plus />
            Primary
          </Button>

          <Button variant="secondary">Secondary</Button>

          <Button variant="outline">Outline</Button>

          <Button variant="ghost">Ghost</Button>

          <Button variant="danger">Delete</Button>

          <Button variant="link">Learn more</Button>

          <Button loading>Processing</Button>

          <Button disabled>Disabled</Button>
        </div>

        <div className="flex items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>

          <Button size="icon" variant="outline" aria-label="Settings">
            <Settings />
          </Button>
        </div>
      </section>

      <Separator />

      <section className="space-y-5">
        <h2 className="text-lg font-semibold">Form elements</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>

            <Input id="email" type="email" placeholder="name@example.com" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>

            <div className="relative">
              <Search
                size={15}
                className="absolute top-2.5 left-3 text-muted"
              />

              <Input
                id="search"
                placeholder="Search anything..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="invalid">Invalid input</Label>

            <Input
              id="invalid"
              invalid
              aria-describedby="invalid-message"
              placeholder="Invalid value"
            />

            <p id="invalid-message" className="text-xs text-danger">
              This field is required.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Workspace role</Label>

            <Select defaultValue="member">
              <SelectTrigger id="role">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="owner">Owner</SelectItem>
                <SelectItem value="admin">Administrator</SelectItem>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="viewer">Viewer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>

          <Textarea
            id="description"
            placeholder="Enter workspace description..."
          />
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="terms"
            checked={checked}
            onCheckedChange={(value) => setChecked(value === true)}
          />

          <Label htmlFor="terms">Enable notifications</Label>
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Menus and overlays</h2>

        <div className="flex flex-wrap items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <MoreHorizontal />
                Actions
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Workspace actions</DropdownMenuLabel>

              <DropdownMenuItem onSelect={() => toast.info("Edit selected")}>
                <Pencil />
                Edit workspace
              </DropdownMenuItem>

              <DropdownMenuItem
                onSelect={() => toast.info("Settings selected")}
              >
                <Settings />
                Settings
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                destructive
                onSelect={() => toast.info("Delete selected")}
              >
                <Trash2 />
                Delete workspace
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Settings">
                <Settings />
              </Button>
            </TooltipTrigger>

            <TooltipContent>Workspace settings</TooltipContent>
          </Tooltip>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">Open dialog</Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create workspace</DialogTitle>

                <DialogDescription>
                  Create a new workspace for your business.
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={(event) => {
                  event.preventDefault();

                  if (!workspaceName.trim()) return;

                  toast.success(`Preview: ${workspaceName.trim()}`);

                  setWorkspaceName("");
                  setDialogOpen(false);
                }}
              >
                <div className="space-y-2">
                  <Label htmlFor="workspace-name">Workspace name</Label>

                  <Input
                    id="workspace-name"
                    value={workspaceName}
                    onChange={(event) => setWorkspaceName(event.target.value)}
                    placeholder="My workspace"
                    required
                  />
                </div>

                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>

                  <Button type="submit" disabled={!workspaceName.trim()}>
                    Create workspace
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Button
            variant="outline"
            onClick={() => toast.success("Operation completed")}
          >
            Show notification
          </Button>
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Data table</h2>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Module</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {[
              {
                name: "Platform foundation",
                status: "In development",
                priority: "High",
              },
              {
                name: "AI Command Center",
                status: "Planned",
                priority: "High",
              },
              {
                name: "Audience Intelligence",
                status: "Planned",
                priority: "Medium",
              },
            ].map((module) => (
              <TableRow key={module.name}>
                <TableCell className="font-medium">{module.name}</TableCell>

                <TableCell>
                  <span className="flex items-center gap-2">
                    <span
                      className={`size-1.5 rounded-full ${
                        module.status === "In development"
                          ? "bg-warning"
                          : "bg-muted-light"
                      }`}
                    />

                    {module.status}
                  </span>
                </TableCell>

                <TableCell className="text-muted">{module.priority}</TableCell>

                <TableCell className="text-right">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`View ${module.name}`}
                    onClick={() => toast.info(module.name)}
                  >
                    <MoreHorizontal />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Loading states</h2>

        <div className="flex items-center gap-3">
          <Spinner size={16} />
          <Spinner size={24} />
          <Spinner size={32} />
        </div>

        <div className="max-w-md space-y-3">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
      </section>

      <Separator />

      <section>
        <h2 className="text-lg font-semibold">Empty state</h2>

        <EmptyState
          icon={FolderOpen}
          title="No workspaces yet"
          description="Create your first workspace to start managing your growth operations."
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus />
              Create workspace
            </Button>
          }
        />
      </section>
    </main>
  );
}
