"use client";

import React, { useState, useEffect } from 'react';
import { Search, Loader2, AlertCircle, RefreshCw, DollarSign, Users, Calendar, TrendingUp } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  payment_status: string;
  currency_symbol: string;
  created_at: string;
  expires_at: string | null;
  discount_applied: number;
  enrolled_at: string;
  price_paid: number | null;
  status: string;
  profiles: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  course?: {
    id: string;
    title: string;
    mode?: string;
    course_type?: string;
    price?: number;
    currency_symbol?: string;
  };
}

interface Discount {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed_amount";
  value: number;
  percentage: number;
  applies_to: string;
  is_global: boolean;
  course_id?: string;
  category?: string;
  valid_from: string;
  valid_until: string;
  usage_limit?: number;
  max_uses?: number;
  used_count?: number;
  is_active: boolean;
}

// Additional Student type for showing inactive students
interface Student {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
}

const StatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = (status: string) => {
    const normalized = status.toLowerCase();
    if (normalized === "active" || normalized === "paid" || normalized === "completed") {
      return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
    } else if (normalized === "inactive" || normalized === "expired" || normalized === "cancelled") {
      return "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
    } else if (normalized === "pending" || normalized === "scheduled") {
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
    }
    return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
  };

  return (
    <Badge variant="secondary" className={getStatusColor(status)}>
      {status}
    </Badge>
  );
};

// Util for fallback course price if truly nothing is available
const getFallbackAmount = (enrollment: Enrollment) => {
  let curr = enrollment.course?.currency_symbol || enrollment.currency_symbol || "$";
  let price = 50000;
  if (enrollment.course && typeof enrollment.course.price === "number") {
    price = enrollment.course.price;
  }
  return `${curr}${price.toFixed(2)}`;
};

type RowType = { type: 'enrollment', data: Enrollment } | { type: 'inactive', data: Student };

const SubscriptionsTab = ({ 
  subscriptions,
  inactiveStudents,
  loading, 
  error, 
  onRefresh 
}: { 
  subscriptions: Enrollment[];
  inactiveStudents?: Student[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
}) => {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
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

  // Show course price, fallback to price_paid, lastly a fallback price
  const formatAmount = (enrollment: Enrollment, currency: string = "$") => {
    let amount: number | null | undefined = undefined;
    let curr = currency;
    if (enrollment.course && typeof enrollment.course.price === "number") {
      amount = enrollment.course.price;
      curr = enrollment.course.currency_symbol || enrollment.currency_symbol || currency;
    } else if (typeof enrollment.price_paid === "number") {
      amount = enrollment.price_paid;
      curr = enrollment.currency_symbol || currency;
    }
    // Provide course price or fallback as requested
    if (amount === null || amount === undefined) {
      return getFallbackAmount(enrollment);
    }
    return `${curr}${amount.toFixed(2)}`;
  };

  const getSubscriptionType = (enrollment: Enrollment) => {
    if (!enrollment.expires_at) return "Lifetime";
    const start = new Date(enrollment.enrolled_at || enrollment.created_at);
    const end = new Date(enrollment.expires_at);
    const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (daysDiff <= 31) return "Monthly";
    if (daysDiff <= 365) return "Yearly";
    return "Custom";
  };

  const getSubscriptionStatus = (enrollment: Enrollment) => {
    if (enrollment.payment_status?.toLowerCase() === "paid") {
      if (enrollment.expires_at) {
        const expiresAt = new Date(enrollment.expires_at);
        const now = new Date();
        return expiresAt > now ? "Active" : "Expired";
      }
      return "Active";
    }
    return enrollment.payment_status || "Pending";
  };

  // Combine subscriptions and inactive students for rendering
  const rows: RowType[] = [
    ...subscriptions.map((enroll) => ({ type: 'enrollment' as const, data: enroll })),
    ...(inactiveStudents || []).map((student) => ({ type: 'inactive' as const, data: student })),
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Student Subscriptions</h2>
        <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg flex items-center gap-3 mb-6">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-sm overflow-x-auto">
        {loading && subscriptions.length === 0 && (!inactiveStudents || inactiveStudents.length === 0) ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            <span className="ml-3 text-gray-600">Loading subscriptions...</span>
          </div>
        ) : (subscriptions.length === 0 && (!inactiveStudents || inactiveStudents.length === 0)) ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-semibold text-gray-900 mb-2">No subscriptions found</p>
            <p className="text-sm text-gray-600">Student enrollments will appear here</p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-3 text-sm font-semibold text-gray-500">Student</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Course</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Type</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Start Date</th>
                <th className="p-3 text-sm font-semibold text-gray-500">End Date</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Status</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => {
                if (row.type === "enrollment") {
                  const sub = row.data as Enrollment;
                  return (
                    <tr key={sub.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="p-3 text-gray-800 font-medium">
                        {sub.profiles?.first_name} {sub.profiles?.last_name}
                      </td>
                      <td className="p-3 text-gray-600">{sub.course?.title || "N/A"}</td>
                      <td className="p-3 text-gray-600">{getSubscriptionType(sub)}</td>
                      <td className="p-3 text-gray-600">{formatDate(sub.enrolled_at || sub.created_at)}</td>
                      <td className="p-3 text-gray-600">{formatDate(sub.expires_at)}</td>
                      <td className="p-3">
                        <StatusBadge status={getSubscriptionStatus(sub)} />
                      </td>
                      <td className="p-3 text-gray-600">
                        {formatAmount(sub, sub.course?.currency_symbol || sub.currency_symbol || "$")}
                      </td>
                    </tr>
                  );
                } else {
                  const stud = row.data as Student;
                  return (
                    <tr key={`inactive-${stud.id}`} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="p-3 text-gray-800 font-medium">
                        {stud.first_name} {stud.last_name}
                      </td>
                      <td className="p-3 text-gray-600">N/A</td>
                      <td className="p-3 text-gray-600">N/A</td>
                      <td className="p-3 text-gray-600">N/A</td>
                      <td className="p-3 text-gray-600">N/A</td>
                      <td className="p-3">
                        <StatusBadge status="Inactive" />
                      </td>
                      <td className="p-3 text-gray-600">N/A</td>
                    </tr>
                  );
                }
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const PaymentHistoryTab = ({ 
  payments, 
  loading, 
  error, 
  searchQuery, 
  setSearchQuery, 
  onRefresh 
}: { 
  payments: Enrollment[];
  loading: boolean;
  error: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onRefresh: () => void;
}) => {
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  // Show course price, fallback to price_paid, lastly a fallback price
  const formatAmount = (enrollment: Enrollment, currency: string = "$") => {
    let amount: number | null | undefined = undefined;
    let curr = currency;
    if (enrollment.course && typeof enrollment.course.price === "number") {
      amount = enrollment.course.price;
      curr = enrollment.course.currency_symbol || enrollment.currency_symbol || currency;
    } else if (typeof enrollment.price_paid === "number") {
      amount = enrollment.price_paid;
      curr = enrollment.currency_symbol || currency;
    }
    if (amount === null || amount === undefined) {
      return getFallbackAmount(enrollment);
    }
    return `${curr}${amount.toFixed(2)}`;
  };

  const filteredPayments = payments.filter((payment: Enrollment) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const studentName = `${payment.profiles?.first_name || ""} ${payment.profiles?.last_name || ""}`.toLowerCase();
    const amount = formatAmount(payment, payment.course?.currency_symbol || payment.currency_symbol || "$").toLowerCase();
    const date = formatDate(payment.enrolled_at || payment.created_at).toLowerCase();
    return studentName.includes(query) || amount.includes(query) || date.includes(query);
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold text-gray-800">Payment History</h2>
        <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg flex items-center gap-3 mb-6">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="mb-6">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Search by user, amount, or date"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm overflow-x-auto">
        {loading && payments.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            <span className="ml-3 text-gray-600">Loading payment history...</span>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-semibold text-gray-900 mb-2">
              {searchQuery ? "No payments found" : "No payment history available"}
            </p>
            <p className="text-sm text-gray-600">
              {searchQuery ? "Try adjusting your search" : "Payment records will appear here"}
            </p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-3 text-sm font-semibold text-gray-500">User</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Course</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Amount</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Date</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Status</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Discount</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment: Enrollment) => (
                <tr key={payment.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="p-3 text-gray-800 font-medium">
                    {payment.profiles?.first_name} {payment.profiles?.last_name}
                  </td>
                  <td className="p-3 text-gray-600">{payment.course?.title || "N/A"}</td>
                  <td className="p-3 text-gray-600 font-medium">
                    {formatAmount(payment, payment.course?.currency_symbol || payment.currency_symbol || "$")}
                  </td>
                  <td className="p-3 text-gray-600">{formatDate(payment.enrolled_at || payment.created_at)}</td>
                  <td className="p-3">
                    <StatusBadge status={payment.payment_status || "Paid"} />
                  </td>
                  <td className="p-3 text-gray-600">
                    {payment.discount_applied > 0 ? `${payment.currency_symbol || "$"}${payment.discount_applied.toFixed(2)}` : "None"}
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

const DiscountsTab = ({ 
  discounts, 
  loading, 
  error, 
  onRefresh 
}: { 
  discounts: Discount[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
}) => {
  const formatDate = (dateString: string) => {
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
      return `${discount.percentage}% off`;
    } else {
      return `$${discount.value} off`;
    }
  };

  const getAppliesTo = (discount: Discount) => {
    if (discount.is_global) return "All Courses";
    if (discount.applies_to === "course") return "Specific Course";
    if (discount.applies_to === "category") return discount.category || "Category";
    return "All Courses";
  };

  const getDiscountStatus = (discount: Discount) => {
    if (!discount.is_active) return "Inactive";
    
    const now = new Date();
    const validFrom = new Date(discount.valid_from);
    const validUntil = new Date(discount.valid_until);

    if (now < validFrom) return "Scheduled";
    if (now > validUntil) return "Expired";
    return "Active";
  };

  const activeDiscounts = discounts.filter(d => getDiscountStatus(d) === "Active");
  const allDiscounts = discounts;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Active Promotions</h2>
        <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg flex items-center gap-3 mb-6">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-sm overflow-x-auto mb-8">
        {loading && discounts.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            <span className="ml-3 text-gray-600">Loading promotions...</span>
          </div>
        ) : activeDiscounts.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-semibold text-gray-900 mb-2">No active promotions</p>
            <p className="text-sm text-gray-600">Active discounts will appear here</p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-3 text-sm font-semibold text-gray-500">Code</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Type</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Discount</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Applies To</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Start Date</th>
                <th className="p-3 text-sm font-semibold text-gray-500">End Date</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {activeDiscounts.map((discount) => (
                <tr key={discount.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="p-3 text-gray-800 font-medium font-mono">{discount.code}</td>
                  <td className="p-3 text-gray-600">{discount.discount_type === "percentage" ? "Percentage" : "Fixed Amount"}</td>
                  <td className="p-3 text-gray-600">{formatDiscount(discount)}</td>
                  <td className="p-3 text-gray-600">{getAppliesTo(discount)}</td>
                  <td className="p-3 text-gray-600">{formatDate(discount.valid_from)}</td>
                  <td className="p-3 text-gray-600">{formatDate(discount.valid_until)}</td>
                  <td className="p-3">
                    <StatusBadge status={getDiscountStatus(discount)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <h2 className="text-2xl font-semibold text-gray-800 mb-6">All Discounts</h2>
      <div className="bg-white p-6 rounded-lg shadow-sm overflow-x-auto">
        {loading && discounts.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            <span className="ml-3 text-gray-600">Loading discounts...</span>
          </div>
        ) : allDiscounts.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-semibold text-gray-900 mb-2">No discounts found</p>
            <p className="text-sm text-gray-600">Create discounts in Marketing Tools</p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-3 text-sm font-semibold text-gray-500">Coupon Code</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Type</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Discount</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Applies To</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Usage</th>
                <th className="p-3 text-sm font-semibold text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {allDiscounts.map((discount) => (
                <tr key={discount.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="p-3 text-gray-800 font-medium font-mono">{discount.code}</td>
                  <td className="p-3 text-gray-600">{discount.discount_type === "percentage" ? "Percentage" : "Fixed Amount"}</td>
                  <td className="p-3 text-gray-600">{formatDiscount(discount)}</td>
                  <td className="p-3 text-gray-600">{getAppliesTo(discount)}</td>
                  <td className="p-3 text-gray-600">
                    {discount.usage_limit 
                      ? `${discount.used_count || 0}/${discount.usage_limit}`
                      : `${discount.used_count || 0} used`
                    }
                  </td>
                  <td className="p-3">
                    <StatusBadge status={getDiscountStatus(discount)} />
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


export default function PaymentsPage() {
    const [activeTab, setActiveTab] = useState('Subscriptions');
    const [subscriptions, setSubscriptions] = useState<Enrollment[]>([]);
    const [payments, setPayments] = useState<Enrollment[]>([]);
    const [discounts, setDiscounts] = useState<Discount[]>([]);
    const [inactiveStudents, setInactiveStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState({
        totalSubscriptions: 0,
        activeSubscriptions: 0,
        totalRevenue: 0,
        totalPayments: 0,
    });

    useEffect(() => {
        fetchAllData();
    }, []);

    const [coursePriceMap, setCoursePriceMap] = useState<Record<string, { price?: number; currency_symbol?: string }>>({});

    const fetchAllData = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
            if (!token) {
                setError("No access token found. Please login again.");
                setLoading(false);
                return;
            }

            const headers = {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            };

            // Fetch all data in parallel
            const [coursesResponse, discountsResponse, usersResponse] = await Promise.allSettled([
                fetch(`${API_BASE_URL}/courses`, { headers }),
                fetch(`${API_BASE_URL}/admin/discounts`, { headers }),
                fetch(`${API_BASE_URL}/admin/users?role=student`, { headers }),
            ]);

            let courses: any[] = [];
            let newCoursePriceMap: Record<string, { price?: number; currency_symbol?: string }> = {};
            if (coursesResponse.status === "fulfilled" && coursesResponse.value.ok) {
                const coursesData = await coursesResponse.value.json();
                courses = coursesData.courses || coursesData || [];
                courses.forEach((course: any) => {
                  newCoursePriceMap[course.id] = {
                    price: course.price,
                    currency_symbol: course.currency_symbol
                  };
                });
                setCoursePriceMap(newCoursePriceMap);
            }

            let students: Student[] = [];
            if (usersResponse && usersResponse.status === "fulfilled" && usersResponse.value.ok) {
                const usersData = await usersResponse.value.json();
                students = usersData.students || usersData || [];
            }

            const allEnrollments: Enrollment[] = [];
            await Promise.all(
                courses.map(async (course: any) => {
                    try {
                        const enrollmentsResponse = await fetch(
                            `${API_BASE_URL}/teacher/course/${course.id}/enrollments`,
                            { headers }
                        );

                        if (enrollmentsResponse.ok) {
                            const enrollmentsData = await enrollmentsResponse.json();
                            const enrollments = enrollmentsData.enrollments || enrollmentsData || [];
                            enrollments.forEach((enrollment: Enrollment) => {
                                allEnrollments.push({
                                    ...enrollment,
                                    course: {
                                        id: course.id,
                                        title: course.title || course.name,
                                        mode: course.mode,
                                        course_type: course.course_type,
                                        price: course.price,
                                        currency_symbol: course.currency_symbol,
                                    },
                                });
                            });
                        }
                    } catch (err) {
                        console.error(`Error fetching enrollments for course ${course.id}:`, err);
                    }
                })
            );

            setSubscriptions(allEnrollments);

            // Find all student IDs that have enrollments
            const enrolledStudentIds = new Set(allEnrollments.map(e => e.profiles?.id).filter(Boolean));

            // Inactive students = students who have no enrollments
            const inactive = Array.isArray(students)
                ? students.filter(s => !enrolledStudentIds.has(s.id))
                : [];

            setInactiveStudents(inactive);

            const paidEnrollments = allEnrollments.filter(
                (e) => e.payment_status?.toLowerCase() === "paid" && (e.course?.price !== undefined && e.course?.price !== null)
            );
            setPayments(paidEnrollments);

            const totalRevenue = paidEnrollments.reduce((sum, e) => {
                if (e.course && typeof e.course.price === "number") {
                  return sum + e.course.price;
                }
                return sum + (e.price_paid || 0);
            }, 0);

            const activeSubscriptions = allEnrollments.filter((e) => {
                if (e.payment_status?.toLowerCase() !== "paid") return false;
                if (e.expires_at) {
                    return new Date(e.expires_at) > new Date();
                }
                return true;
            }).length;

            setStats({
                totalSubscriptions: allEnrollments.length,
                activeSubscriptions,
                totalRevenue,
                totalPayments: paidEnrollments.length,
            });

            if (discountsResponse.status === "fulfilled" && discountsResponse.value.ok) {
                const discountsData = await discountsResponse.value.json();
                const discountsArray = discountsData.discounts || discountsData || [];
                setDiscounts(discountsArray);
            }
        } catch (err: any) {
            console.error("Error fetching data:", err);
            setError(err.message || "Failed to load data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchAllData();
        setRefreshing(false);
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'Subscriptions':
                return (
                    <SubscriptionsTab
                        subscriptions={subscriptions}
                        inactiveStudents={inactiveStudents}
                        loading={loading}
                        error={error}
                        onRefresh={handleRefresh}
                    />
                );
            case 'Payment History':
                return (
                    <PaymentHistoryTab
                        payments={payments}
                        loading={loading}
                        error={error}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        onRefresh={handleRefresh}
                    />
                );
            case 'Discounts & Promotions':
                return (
                    <DiscountsTab
                        discounts={discounts}
                        loading={loading}
                        error={error}
                        onRefresh={handleRefresh}
                    />
                );
            default:
                return (
                    <SubscriptionsTab
                        subscriptions={subscriptions}
                        inactiveStudents={inactiveStudents}
                        loading={loading}
                        error={error}
                        onRefresh={handleRefresh}
                    />
                );
        }
    };
    
    const tabs = ['Subscriptions', 'Payment History', 'Discounts & Promotions'];

    return (
        <div>
            <div className="mb-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Payments & Subscriptions</h1>
                        <p className="text-gray-600 mt-1">View payment history, invoices, and comprehensive revenue reports for the platform.</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing || loading}>
                        <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg flex items-center gap-3 mb-6">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span className="font-medium">{error}</span>
                </div>
            )}

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
                <Card className="py-2 min-w-0">
                    <CardContent className="flex items-center gap-2 justify-between px-2">
                        <span className="text-xs font-medium text-gray-600 whitespace-nowrap truncate">
                            Total Subscriptions
                        </span>
                        <span className="text-lg font-bold leading-tight">{stats.totalSubscriptions}</span>
                        <span className="text-[10px] text-gray-500 truncate ml-1">All enrollments</span>
                    </CardContent>
                </Card>
                <Card className="py-2 min-w-0">
                    <CardContent className="flex items-center gap-2 justify-between px-2">
                        <span className="text-xs font-medium text-gray-600 whitespace-nowrap truncate">
                            Active Subscriptions
                        </span>
                        <span className="text-lg font-bold text-green-600 leading-tight">{stats.activeSubscriptions}</span>
                        <span className="text-[10px] text-gray-500 truncate ml-1">Currently active</span>
                    </CardContent>
                </Card>
                <Card className="py-2 min-w-0">
                    <CardContent className="flex items-center gap-2 justify-between px-2">
                        <span className="text-xs font-medium text-gray-600 whitespace-nowrap truncate">
                            Total Revenue
                        </span>
                        <span className="text-lg font-bold text-blue-600 leading-tight">
                            ${stats.totalRevenue.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-gray-500 truncate ml-1">From all payments</span>
                    </CardContent>
                </Card>
                <Card className="py-2 min-w-0">
                    <CardContent className="flex items-center gap-2 justify-between px-2">
                        <span className="text-xs font-medium text-gray-600 whitespace-nowrap truncate">
                            Total Payments
                        </span>
                        <span className="text-lg font-bold leading-tight">{stats.totalPayments}</span>
                        <span className="text-[10px] text-gray-500 truncate ml-1">Completed transactions</span>
                    </CardContent>
                </Card>
            </div>
            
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
        </div>
    );
}
