import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { insertActivitySchema } from "@shared/schema";
import { z } from "zod";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const activityFormSchema = insertActivitySchema.extend({
  amount: z.coerce.number().positive("Amount must be positive"),
  category: z.string().min(1, "Please select a category"),
  subcategory: z.string().min(1, "Please select an activity type"),
  unit: z.string().min(1, "Unit is required"),
  date: z.string().min(1, "Date is required"),
}).omit({ userId: true });

type ActivityFormData = z.infer<typeof activityFormSchema>;

export default function ActivityForm() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const { data: carbonOptions } = useQuery({
    queryKey: ["/api/carbon-options"],
    enabled: isAuthenticated,
  });

  const form = useForm<ActivityFormData>({
    resolver: zodResolver(activityFormSchema),
    defaultValues: {
      category: "",
      subcategory: "",
      amount: 0,
      unit: "",
      date: new Date().toISOString().split('T')[0],
    },
  });

  const createActivityMutation = useMutation({
    mutationFn: async (data: ActivityFormData) => {
      console.log("Frontend: Submitting activity data:", data);
      // The userId will be added by the backend from the authenticated user
      const response = await apiRequest("POST", "/api/activities", data);
      const result = await response.json();
      console.log("Frontend: Activity response:", result);
      return result;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Activity logged successfully!",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
    onError: (error) => {
      console.error("Frontend: Activity creation error:", error);
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: `Failed to log activity: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ActivityFormData) => {
    console.log("Frontend: Form submitted with data:", data);
    console.log("Frontend: Form validation errors:", form.formState.errors);
    createActivityMutation.mutate(data);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    form.setValue("category", category);
    form.setValue("subcategory", "");
    form.setValue("unit", "");
  };

  const handleSubcategoryChange = (subcategory: string) => {
    form.setValue("subcategory", subcategory);
    if (carbonOptions && selectedCategory) {
      const unit = carbonOptions[selectedCategory]?.[subcategory]?.unit;
      if (unit) {
        form.setValue("unit", unit);
      }
    }
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--carbon-green)]"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Log New Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
                    console.log("Frontend: Form submission failed with errors:", errors);
                    toast({
                      title: "Form Error",
                      description: "Please fill in all required fields",
                      variant: "destructive",
                    });
                  })} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Activity Category</FormLabel>
                          <Select
                            onValueChange={handleCategoryChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {carbonOptions ? (
                                Object.keys(carbonOptions).map((category) => (
                                  <SelectItem key={category} value={category}>
                                    {category.charAt(0).toUpperCase() + category.slice(1)}
                                  </SelectItem>
                                ))
                              ) : (
                                <SelectItem value="loading">Loading...</SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="subcategory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Activity Type</FormLabel>
                          <Select
                            onValueChange={handleSubcategoryChange}
                            value={field.value}
                            disabled={!selectedCategory}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select activity type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {selectedCategory && carbonOptions?.[selectedCategory] ? (
                                Object.entries(carbonOptions[selectedCategory]).map(([key, value]) => (
                                  <SelectItem key={key} value={key}>
                                    {value.label}
                                  </SelectItem>
                                ))
                              ) : (
                                <SelectItem value="none">Select category first</SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount</FormLabel>
                          <div className="flex items-center space-x-2">
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                placeholder="0"
                                {...field}
                              />
                            </FormControl>
                            <span className="text-sm text-slate-600 min-w-[50px]">
                              {form.watch("unit") || "unit"}
                            </span>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex items-center space-x-3 pt-4">
                      <Button
                        type="submit"
                        className="flex-1 bg-[var(--carbon-green)] hover:bg-[var(--carbon-dark-green)]"
                        disabled={createActivityMutation.isPending}
                        onClick={() => {
                          console.log("Frontend: Log Activity button clicked");
                          console.log("Frontend: Form values:", form.getValues());
                          console.log("Frontend: Form errors:", form.formState.errors);
                          console.log("Frontend: Form isValid:", form.formState.isValid);
                        }}
                      >
                        {createActivityMutation.isPending ? "Logging..." : "Log Activity"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => form.reset()}
                      >
                        Clear
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
