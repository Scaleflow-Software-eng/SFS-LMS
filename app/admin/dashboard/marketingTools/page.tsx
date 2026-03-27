"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle, RefreshCw, Plus, X, CheckCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface Discount {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed_amount";
  discount_value: number;
  usage_limit?: number;
  used_count?: number;
  expiry_date?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const StatusBadge = ({ status }: { status: boolean }) => {
  const baseClasses = "px-3 py-1 text-sm rounded-full font-medium";
  return (
    <Badge
      variant={status ? "default" : "secondary"}
      className={status ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-800"}
    >
      {status ? "Active" : "Inactive"}
    </Badge>
  );
};

const CouponsTab = ({ 
  discounts, 
  loading, 
  error, 
  onRefresh, 
  onCreateDiscount 
}: { 
  discounts: Discount[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
  onCreateDiscount: () => void;
}) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return "No expiry";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const formatDiscount = (discount: Discount) => {
    if (discount.discount_type === "percentage") {
      return `${discount.discount_value}% off`;
    } else {
      return `$${discount.discount_value} off`;
    }
  };

  const getUsageText = (discount: Discount) => {
    if (discount.usage_limit) {
      return `${discount.used_count || 0}/${discount.usage_limit}`;
    }
    return `${discount.used_count || 0} used`;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Discounts</h2>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            onClick={onCreateDiscount}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Discount
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg flex items-center gap-3 mb-6">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">{error}</span>
          <button
            onClick={() => {}}
            className="ml-auto text-red-600 hover:text-red-800"
          >
            ×
          </button>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-sm overflow-x-auto">
        {loading && discounts.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            <span className="ml-3 text-gray-600">Loading discounts...</span>
          </div>
        ) : discounts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg font-semibold text-gray-900 mb-2">No discounts found</p>
            <p className="text-sm text-gray-600 mb-4">Create your first discount to get started</p>
            <Button onClick={onCreateDiscount} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Discount
            </Button>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-3 text-sm font-semibold text-gray-500">Coupon Code</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Discount</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Usage</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Expiry Date</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Status</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Created</th>
              </tr>
            </thead>
            <tbody>
              {discounts.map((discount) => (
                <tr key={discount.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="p-3 text-gray-800 font-medium font-mono">{discount.code}</td>
                  <td className="p-3 text-gray-600">{formatDiscount(discount)}</td>
                  <td className="p-3 text-gray-600">{getUsageText(discount)}</td>
                  <td className="p-3 text-gray-600">{formatDate(discount.expiry_date)}</td>
                  <td className="p-3">
                    <StatusBadge status={discount.is_active} />
                  </td>
                  <td className="p-3 text-gray-600 text-sm">
                    {formatDate(discount.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const PlaceholderTab = ({ title }: { title: string }) => (
    <div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">{title}</h2>
        <div className="bg-white p-6 rounded-lg shadow-sm text-center text-gray-500">
            <p>Content for {title} will be available soon.</p>
        </div>
    </div>
);

export default function MarketingPage() {
    const [activeTab, setActiveTab] = useState('Coupons');
    const [discounts, setDiscounts] = useState<Discount[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [creating, setCreating] = useState(false);
    const [courses, setCourses] = useState<any[]>([]);
    const [loadingCourses, setLoadingCourses] = useState(false);
    
    // Create discount form state - matching API structure
    const [discountForm, setDiscountForm] = useState({
        code: "",
        discount_type: "percentage" as "percentage" | "fixed_amount",
        value: "",
        percentage: "",
        applies_to: "global" as "global" | "course" | "category",
        course_id: "",
        category: "",
        is_global: true,
        valid_from: "",
        valid_until: "",
        usage_limit: "",
        max_uses: "",
    });

    useEffect(() => {
        fetchDiscounts();
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            setLoadingCourses(true);
            const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
            if (!token) return;

            const response = await fetch(`${API_BASE_URL}/courses`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });

            if (response.ok) {
                const data = await response.json();
                const coursesArray = data.courses || data || [];
                setCourses(coursesArray);
            }
        } catch (err) {
            console.error("Error fetching courses:", err);
        } finally {
            setLoadingCourses(false);
        }
    };

    const fetchDiscounts = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
            if (!token) {
                setError("No access token found. Please login again.");
                setLoading(false);
                return;
            }

            const response = await fetch(`${API_BASE_URL}/admin/discounts`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });

            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    setError("Unauthorized access. Please login again.");
                } else {
                    const errorData = await response.json().catch(() => ({}));
                    setError(errorData.detail || errorData.message || `Failed to fetch discounts: ${response.status}`);
                }
                setLoading(false);
                return;
            }

            const data = await response.json();
            // Handle different response formats
            let discountsArray: Discount[] = [];
            if (Array.isArray(data)) {
                discountsArray = data;
            } else if (data.discounts && Array.isArray(data.discounts)) {
                discountsArray = data.discounts;
            } else if (data.data && Array.isArray(data.data)) {
                discountsArray = data.data;
            }

            setDiscounts(discountsArray);
        } catch (err: any) {
            console.error("Error fetching discounts:", err);
            setError(err.message || "Failed to load discounts. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateDiscount = async () => {
        // Validation
        if (!discountForm.code.trim()) {
            setError("Coupon code is required");
            return;
        }

        if (discountForm.discount_type === "percentage") {
            if (!discountForm.percentage || parseFloat(discountForm.percentage) <= 0 || parseFloat(discountForm.percentage) > 100) {
                setError("Percentage must be between 1 and 100");
                return;
            }
        } else {
            if (!discountForm.value || parseFloat(discountForm.value) <= 0) {
                setError("Value must be greater than 0");
                return;
            }
        }

        if (!discountForm.valid_from) {
            setError("Valid from date is required");
            return;
        }

        if (!discountForm.valid_until) {
            setError("Valid until date is required");
            return;
        }

        if (new Date(discountForm.valid_until) <= new Date(discountForm.valid_from)) {
            setError("Valid until date must be after valid from date");
            return;
        }

        try {
            setCreating(true);
            setError("");

            const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
            if (!token) {
                setError("No access token found. Please login again.");
                return;
            }

            // Build payload according to API structure
            const payload: any = {
                code: discountForm.code.trim().toUpperCase(),
                discount_type: discountForm.discount_type,
                value: discountForm.discount_type === "fixed_amount" ? parseFloat(discountForm.value) : 0,
                percentage: discountForm.discount_type === "percentage" ? parseFloat(discountForm.percentage) : 0,
                applies_to: discountForm.applies_to,
                is_global: discountForm.is_global,
                valid_from: new Date(discountForm.valid_from).toISOString(),
                valid_until: new Date(discountForm.valid_until).toISOString(),
            };

            // Add optional fields
            if (discountForm.usage_limit) {
                payload.usage_limit = parseInt(discountForm.usage_limit);
            }

            if (discountForm.max_uses) {
                payload.max_uses = parseInt(discountForm.max_uses);
            }

            // Add course_id if not global
            if (!discountForm.is_global && discountForm.applies_to === "course" && discountForm.course_id) {
                payload.course_id = discountForm.course_id;
            }

            // Add category if applies to category
            if (!discountForm.is_global && discountForm.applies_to === "category" && discountForm.category) {
                payload.category = discountForm.category;
            }

            const response = await fetch(`${API_BASE_URL}/admin/discounts`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                setError(errorData.detail || errorData.message || "Failed to create discount");
                return;
            }

            setSuccessMessage("Discount created successfully!");
            setShowCreateDialog(false);
            setDiscountForm({
                code: "",
                discount_type: "percentage",
                value: "",
                percentage: "",
                applies_to: "global",
                course_id: "",
                category: "",
                is_global: true,
                valid_from: "",
                valid_until: "",
                usage_limit: "",
                max_uses: "",
            });

            // Refresh discounts list
            await fetchDiscounts();

            setTimeout(() => setSuccessMessage(""), 5000);
        } catch (err: any) {
            console.error("Error creating discount:", err);
            setError(err.message || "Failed to create discount. Please try again.");
        } finally {
            setCreating(false);
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'Coupons':
                return (
                    <CouponsTab
                        discounts={discounts}
                        loading={loading}
                        error={error}
                        onRefresh={fetchDiscounts}
                        onCreateDiscount={() => setShowCreateDialog(true)}
                    />
                );
            case 'Referral Program':
                return <PlaceholderTab title="Referral Program" />;
            case 'Campaigns':
                return <PlaceholderTab title="Campaigns" />;
            default:
                return (
                    <CouponsTab
                        discounts={discounts}
                        loading={loading}
                        error={error}
                        onRefresh={fetchDiscounts}
                        onCreateDiscount={() => setShowCreateDialog(true)}
                    />
                );
        }
    };
    
    const tabs = ['Coupons', 'Referral Program', 'Campaigns'];

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Marketing Tools</h1>
                <p className="text-gray-600 mt-1">Manage your coupons, referral programs, and other marketing initiatives.</p>
            </div>

            {successMessage && (
                <div className="bg-green-50 border-l-4 border-green-400 text-green-800 px-4 py-3 rounded-lg flex items-center gap-3 mb-6">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    <span className="font-medium">{successMessage}</span>
                    <button
                        onClick={() => setSuccessMessage("")}
                        className="ml-auto text-green-600 hover:text-green-800"
                    >
                        ×
                    </button>
                </div>
            )}
            
            <div className="flex border-b border-gray-300 mb-8">
                {tabs.map(tab => (
                     <button 
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`py-2 px-4 font-semibold ${activeTab === tab ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
                        {tab}
                     </button>
                ))}
            </div>

            <div>
                {renderContent()}
            </div>

            {/* Create Discount Dialog */}
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader className="">
                        <DialogTitle className="text-xl sm:text-2xl">Create New Discount</DialogTitle>
                        <DialogDescription className="">
                            Create a new discount code for your courses
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 sm:space-y-6 mt-4">
                        <div>
                            <Label htmlFor="code" className="text-sm font-medium text-gray-700 mb-1 block">
                                Coupon Code *
                            </Label>
                            <Input
                                id="code"
                                value={discountForm.code}
                                onChange={(e) => setDiscountForm({ ...discountForm, code: e.target.value.toUpperCase() })}
                                placeholder="SUMMER20"
                                className="w-full"
                                maxLength={50}
                            />
                            <p className="text-xs text-gray-500 mt-1">Enter a unique coupon code (letters and numbers only)</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="discount_type" className="text-sm font-medium text-gray-700 mb-1 block">
                                    Discount Type *
                                </Label>
                                <Select
                                    value={discountForm.discount_type}
                                    onValueChange={(value: "percentage" | "fixed_amount") =>
                                        setDiscountForm({ ...discountForm, discount_type: value })
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="">
                                        <SelectItem value="percentage" className="">Percentage</SelectItem>
                                        <SelectItem value="fixed_amount" className="">Fixed Amount</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="discount_value" className="text-sm font-medium text-gray-700 mb-1 block">
                                    {discountForm.discount_type === "percentage" ? "Percentage *" : "Value *"}
                                </Label>
                                <Input
                                    id="discount_value"
                                    type="number"
                                    min="0"
                                    max={discountForm.discount_type === "percentage" ? "100" : undefined}
                                    step="0.01"
                                    value={discountForm.discount_type === "percentage" ? discountForm.percentage : discountForm.value}
                                    onChange={(e) => {
                                        if (discountForm.discount_type === "percentage") {
                                            setDiscountForm({ ...discountForm, percentage: e.target.value });
                                        } else {
                                            setDiscountForm({ ...discountForm, value: e.target.value });
                                        }
                                    }}
                                    placeholder={discountForm.discount_type === "percentage" ? "20" : "50"}
                                    className="w-full"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    {discountForm.discount_type === "percentage" ? "Enter percentage (1-100)" : "Enter amount (e.g., 50 for $50)"}
                                </p>
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="applies_to" className="text-sm font-medium text-gray-700 mb-1 block">
                                Applies To *
                            </Label>
                            <Select
                                value={discountForm.applies_to}
                                onValueChange={(value: "global" | "course" | "category") => {
                                    setDiscountForm({ 
                                        ...discountForm, 
                                        applies_to: value,
                                        is_global: value === "global",
                                        course_id: value !== "course" ? "" : discountForm.course_id,
                                        category: value !== "category" ? "" : discountForm.category,
                                    });
                                }}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="">
                                    <SelectItem value="global" className="">Global (All Courses)</SelectItem>
                                    <SelectItem value="course" className="">Specific Course</SelectItem>
                                    <SelectItem value="category" className="">Category</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {discountForm.applies_to === "course" && (
                            <div>
                                <Label htmlFor="course_id" className="text-sm font-medium text-gray-700 mb-1 block">
                                    Select Course *
                                </Label>
                                <Select
                                    value={discountForm.course_id}
                                    onValueChange={(value) => setDiscountForm({ ...discountForm, course_id: value })}
                                    disabled={loadingCourses}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder={loadingCourses ? "Loading courses..." : "Select a course"} />
                                    </SelectTrigger>
                                    <SelectContent className="">
                                        {courses.map((course) => (
                                            <SelectItem key={course.id} value={course.id} className="">
                                                {course.title || course.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {discountForm.applies_to === "category" && (
                            <div>
                                <Label htmlFor="category" className="text-sm font-medium text-gray-700 mb-1 block">
                                    Category *
                                </Label>
                                <Input
                                    id="category"
                                    value={discountForm.category}
                                    onChange={(e) => setDiscountForm({ ...discountForm, category: e.target.value })}
                                    placeholder="e.g., French, Spanish, Beginner"
                                    className="w-full"
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="valid_from" className="text-sm font-medium text-gray-700 mb-1 block">
                                    Valid From *
                                </Label>
                                <Input
                                    id="valid_from"
                                    type="datetime-local"
                                    value={discountForm.valid_from}
                                    onChange={(e) => setDiscountForm({ ...discountForm, valid_from: e.target.value })}
                                    className="w-full"
                                    min={new Date().toISOString().slice(0, 16)}
                                />
                                <p className="text-xs text-gray-500 mt-1">Date and time when discount becomes active</p>
                            </div>

                            <div>
                                <Label htmlFor="valid_until" className="text-sm font-medium text-gray-700 mb-1 block">
                                    Valid Until *
                                </Label>
                                <Input
                                    id="valid_until"
                                    type="datetime-local"
                                    value={discountForm.valid_until}
                                    onChange={(e) => setDiscountForm({ ...discountForm, valid_until: e.target.value })}
                                    className="w-full"
                                    min={discountForm.valid_from || new Date().toISOString().slice(0, 16)}
                                />
                                <p className="text-xs text-gray-500 mt-1">Date and time when discount expires</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="usage_limit" className="text-sm font-medium text-gray-700 mb-1 block">
                                    Usage Limit (Optional)
                                </Label>
                                <Input
                                    id="usage_limit"
                                    type="number"
                                    min="1"
                                    value={discountForm.usage_limit}
                                    onChange={(e) => setDiscountForm({ ...discountForm, usage_limit: e.target.value })}
                                    placeholder="100"
                                    className="w-full"
                                />
                                <p className="text-xs text-gray-500 mt-1">Maximum number of times this discount can be used</p>
                            </div>

                            <div>
                                <Label htmlFor="max_uses" className="text-sm font-medium text-gray-700 mb-1 block">
                                    Max Uses (Optional)
                                </Label>
                                <Input
                                    id="max_uses"
                                    type="number"
                                    min="1"
                                    value={discountForm.max_uses}
                                    onChange={(e) => setDiscountForm({ ...discountForm, max_uses: e.target.value })}
                                    placeholder="50"
                                    className="w-full"
                                />
                                <p className="text-xs text-gray-500 mt-1">Maximum uses per user (if applicable)</p>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setShowCreateDialog(false);
                                    setDiscountForm({
                                        code: "",
                                        discount_type: "percentage",
                                        value: "",
                                        percentage: "",
                                        applies_to: "global",
                                        course_id: "",
                                        category: "",
                                        is_global: true,
                                        valid_from: "",
                                        valid_until: "",
                                        usage_limit: "",
                                        max_uses: "",
                                    });
                                    setError("");
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleCreateDiscount}
                                disabled={
                                    creating || 
                                    !discountForm.code.trim() || 
                                    !discountForm.valid_from || 
                                    !discountForm.valid_until ||
                                    (discountForm.discount_type === "percentage" && (!discountForm.percentage || parseFloat(discountForm.percentage) <= 0)) ||
                                    (discountForm.discount_type === "fixed_amount" && (!discountForm.value || parseFloat(discountForm.value) <= 0)) ||
                                    (discountForm.applies_to === "course" && !discountForm.course_id) ||
                                    (discountForm.applies_to === "category" && !discountForm.category)
                                }
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                {creating ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Create Discount
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
