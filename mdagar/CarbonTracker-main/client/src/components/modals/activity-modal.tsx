import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { insertActivitySchema } from "@shared/schema";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";

const activityFormSchema = insertActivitySchema.extend({
  amount: z.coerce.number().positive("Amount must be positive"),
  category: z.string().min(1, "Please select a category"),
  subcategory: z.string().min(1, "Please select details"),
  unit: z.string().min(1, "Unit is required"),
  date: z.string().min(1, "Date is required"),
}).omit({ userId: true });

type ActivityFormData = z.infer<typeof activityFormSchema>;

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ActivityModal({ isOpen, onClose }: ActivityModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const { data: carbonOptions } = useQuery({
    queryKey: ["/api/carbon-options"],
    enabled: isOpen,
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
      console.log("ActivityModal: Submitting activity data:", data);
      const response = await apiRequest("POST", "/api/activities", data);
      const result = await response.json();
      console.log("ActivityModal: Activity response:", result);
      return result;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Activity logged successfully!",
      });
      form.reset();
      onClose();
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
    onError: (error) => {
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
        description: "Failed to log activity. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ActivityFormData) => {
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

  const handleClose = () => {
    form.reset();
    setSelectedCategory("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold">Log New Activity</DialogTitle>
            <Button variant="ghost" size="icon" onClick={handleClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
            console.log("ActivityModal: Form submission failed with errors:", errors);
            toast({
              title: "Form Error",
              description: "Please fill in all required fields",
              variant: "destructive",
            });
          })} className="space-y-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Activity Type</FormLabel>
                  <Select
                    onValueChange={handleCategoryChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select activity type" />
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
                  <FormLabel>Details</FormLabel>
                  <Select
                    onValueChange={handleSubcategoryChange}
                    value={field.value}
                    disabled={!selectedCategory}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select details" />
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
                        <SelectItem value="none">Select activity type first</SelectItem>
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
                    <span className="text-sm text-slate-600 min-w-[40px]">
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
              >
                {createActivityMutation.isPending ? "Logging..." : "Log Activity"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={handleClose}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
