"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function GeneralSettingsPage() {
    const [workspaceName, setWorkspaceName] = useState("Acme Corp");
    const [industry, setIndustry] = useState("Service Business");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setIsLoading(false);
        // In a real app, show a toast here
        console.log("Updated:", { workspaceName, industry });
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Business Profile</h3>
                <p className="text-sm text-text-muted">
                    This is how your business will appear to customers.
                </p>
            </div>
            <Separator className="bg-white/10" />

            <form onSubmit={handleSubmit}>
                <Card className="glass border-white/10">
                    <CardHeader>
                        <CardTitle>Workspace Name</CardTitle>
                        <CardDescription>
                            The visible name of your business on booking pages and emails.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid w-full items-center gap-4">
                            <div className="flex flex-col space-y-1.5">
                                <Label htmlFor="name">Business Name</Label>
                                <Input
                                    id="name"
                                    value={workspaceName}
                                    onChange={(e) => setWorkspaceName(e.target.value)}
                                    className="bg-white/5 border-white/10"
                                />
                            </div>
                            <div className="flex flex-col space-y-1.5">
                                <Label htmlFor="industry">Industry</Label>
                                <Input
                                    id="industry"
                                    value={industry}
                                    onChange={(e) => setIndustry(e.target.value)}
                                    className="bg-white/5 border-white/10"
                                />
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between border-t border-white/10 px-6 py-4">
                        <span className="text-xs text-text-muted">
                            Changes will be reflected immediately.
                        </span>
                        <Button disabled={isLoading}>
                            {isLoading ? "Saving..." : "Save Changes"}
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
