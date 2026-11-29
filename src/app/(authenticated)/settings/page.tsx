"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

const ROLES = ["HiringAdmin", "HiringManager", "Interviewer", "Recruiter"] as const;
type Role = (typeof ROLES)[number];

export default function SettingsPage() {
  const users = useQuery(api.users.list);
  const departments = useQuery(api.departments.list);
  const me = useQuery(api.users.getCurrentUser);
  const updateUser = useMutation(api.users.update);
  const isAdmin = me?.role === "HiringAdmin";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
        </TabsList>
        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Users</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Active</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(users ?? []).map((u) => (
                    <TableRow key={u._id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        {isAdmin && u._id !== me?._id ? (
                          <select
                            aria-label={`Role for ${u.name}`}
                            className="h-8 rounded-md border bg-background px-2 text-sm"
                            value={u.role}
                            onChange={(e) => updateUser({ id: u._id, role: e.target.value as Role }).catch(console.error)}
                          >
                            {ROLES.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        ) : (
                          <Badge variant="outline">{u.role}</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {isAdmin && u._id !== me?._id ? (
                          <Button
                            size="sm"
                            variant={u.isActive ? "outline" : "default"}
                            onClick={() => updateUser({ id: u._id, isActive: !u.isActive }).catch(console.error)}
                          >
                            {u.isActive ? "Deactivate" : "Activate"}
                          </Button>
                        ) : (
                          u.isActive ? "Yes" : "No"
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="departments" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Departments</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(departments ?? []).map((d) => (
                    <TableRow key={d._id}>
                      <TableCell className="font-medium">{d.name}</TableCell>
                      <TableCell>{d.description}</TableCell>
                      <TableCell><Badge variant={d.status === "Active" ? "default" : "secondary"}>{d.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
