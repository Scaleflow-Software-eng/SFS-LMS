"use client"

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { BookOpen, Users, FileText, Ticket, GraduationCap, ClipboardList, UserPlus, AlertCircle, CheckCircle, HelpCircle } from "lucide-react"

export default function SubAdminGuidePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Title Page */}
        {/* <Card className="border-2 border-blue-200 shadow-xl">
          <CardContent className="text-center py-16">
            <BookOpen className="w-20 h-20 mx-auto mb-6 text-blue-600" />
            <h1 className="text-5xl font-bold text-slate-800 mb-4">SubAdmin Guide</h1>
            <p className="text-xl text-slate-600 mb-2">Complete Documentation & Reference Manual</p>
            <p className="text-sm text-slate-500">Version 1.0 | Last Updated: December 2025</p>
          </CardContent>
        </Card> */}

        {/* Table of Contents */}
        {/* <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <CardTitle className="text-2xl flex items-center gap-2">
              <FileText className="w-6 h-6" />
              Table of Contents
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid gap-3">
              <a href="#chapter-1" className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors cursor-pointer group">
                <span className="font-bold text-blue-600 min-w-[3rem] group-hover:underline">Chapter 1</span>
                <div>
                  <div className="font-semibold text-slate-800 group-hover:text-blue-700">Introduction & Welcome</div>
                  <div className="text-sm text-slate-600">Understanding your role as a SubAdmin</div>
                </div>
              </a>
              <div className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors">
                <span className="font-bold text-blue-600 min-w-[3rem]">Chapter 2</span>
                <div>
                  <div className="font-semibold text-slate-800">Core Responsibilities</div>
                  <div className="text-sm text-slate-600">Key duties and expectations</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors">
                <span className="font-bold text-blue-600 min-w-[3rem]">Chapter 3</span>
                <div>
                  <div className="font-semibold text-slate-800">Resource Management</div>
                  <div className="text-sm text-slate-600">Managing educational materials and content</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors">
                <span className="font-bold text-blue-600 min-w-[3rem]">Chapter 4</span>
                <div>
                  <div className="font-semibold text-slate-800">Support Ticket System</div>
                  <div className="text-sm text-slate-600">Handling queries and resolving issues</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors">
                <span className="font-bold text-blue-600 min-w-[3rem]">Chapter 5</span>
                <div>
                  <div className="font-semibold text-slate-800">Course Management</div>
                  <div className="text-sm text-slate-600">Creating and organizing courses</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors">
                <span className="font-bold text-blue-600 min-w-[3rem]">Chapter 6</span>
                <div>
                  <div className="font-semibold text-slate-800">Assessment Administration</div>
                  <div className="text-sm text-slate-600">Creating and monitoring tests</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors">
                <span className="font-bold text-blue-600 min-w-[3rem]">Chapter 7</span>
                <div>
                  <div className="font-semibold text-slate-800">Teacher Course Assignment</div>
                  <div className="text-sm text-slate-600">Managing teacher-course relationships</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors">
                <span className="font-bold text-blue-600 min-w-[3rem]">Chapter 8</span>
                <div>
                  <div className="font-semibold text-slate-800">Student Enrollment</div>
                  <div className="text-sm text-slate-600">Processing and managing enrollments</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors">
                <span className="font-bold text-blue-600 min-w-[3rem]">Chapter 9</span>
                <div>
                  <div className="font-semibold text-slate-800">Best Practices & Guidelines</div>
                  <div className="text-sm text-slate-600">Professional standards and protocols</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded hover:bg-slate-50 transition-colors">
                <span className="font-bold text-blue-600 min-w-[3rem]">Chapter 10</span>
                <div>
                  <div className="font-semibold text-slate-800">Support & Resources</div>
                  <div className="text-sm text-slate-600">Getting help and additional information</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card> */}

        {/* Chapter 1: Introduction */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <div className="flex items-center gap-3">
              <Users className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 1</div>
                <CardTitle className="text-2xl">Introduction & Welcome</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-blue-200">1.1 Welcome to Your New Role</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                Congratulations on joining our team as a SubAdmin! This comprehensive guide has been designed to help you understand your responsibilities, master the platform's features, and excel in your role. Whether you're just starting or need a quick reference, this documentation will serve as your go-to resource.
              </p>
              <p className="text-slate-700 leading-relaxed">
                As a SubAdmin, you play a crucial role in maintaining the quality and efficiency of our educational platform. Your work directly impacts the experience of students, teachers, and administrators alike.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-blue-200">1.2 What is a SubAdmin?</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                A SubAdmin serves as a vital bridge between the platform's end users (students and teachers) and the main administrative team. You have elevated permissions that allow you to manage content, respond to issues, and ensure the smooth operation of educational services within your assigned domain.
              </p>
              <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-r">
                <p className="text-sm font-semibold text-blue-900 mb-2">Key Definition:</p>
                <p className="text-sm text-blue-800">
                  SubAdmins are trusted team members with administrative capabilities to manage day-to-day operations, handle user support, and maintain platform quality without requiring constant oversight from primary administrators.
                </p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-blue-200">1.3 Your Position in the Platform Hierarchy</h3>
              <div className="bg-slate-50 p-6 rounded-lg">
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <div className="w-32 font-semibold text-slate-700">Primary Admin</div>
                    <div className="flex-1 text-sm text-slate-600">Full system access and control</div>
                  </div>
                  <div className="ml-8 border-l-2 border-blue-400 pl-4 py-2">
                    <div className="flex items-center gap-4">
                      <div className="w-24 font-semibold text-blue-700">SubAdmin</div>
                      <div className="flex-1 text-sm text-slate-600">You are here - Elevated permissions for daily operations</div>
                    </div>
                  </div>
                  <div className="ml-16 border-l-2 border-slate-300 pl-4 py-2">
                    <div className="flex items-center gap-4">
                      <div className="w-24 font-medium text-slate-600">Teachers</div>
                      <div className="flex-1 text-sm text-slate-500">Course instruction and student management</div>
                    </div>
                  </div>
                  <div className="ml-16 border-l-2 border-slate-300 pl-4 py-2">
                    <div className="flex items-center gap-4">
                      <div className="w-24 font-medium text-slate-600">Students</div>
                      <div className="flex-1 text-sm text-slate-500">Learning and course participation</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Chapter 2: Core Responsibilities */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 2</div>
                <CardTitle className="text-2xl">Core Responsibilities</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-blue-200">2.1 Overview of Your Role</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                As a SubAdmin, your primary function is to ensure the platform operates smoothly for all users. This involves a combination of content management, user support, and quality assurance activities.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-blue-200">2.2 Primary Duties</h3>
              <div className="space-y-4">
                <div className="border-l-4 border-blue-500 pl-4 py-2">
                  <h4 className="font-bold text-slate-800 mb-2">Communication Bridge</h4>
                  <p className="text-slate-700 text-sm leading-relaxed">
                    Facilitate clear and effective communication between platform users (students and teachers) and the main administrative team. You serve as the first point of contact for many queries and concerns.
                  </p>
                </div>

                <div className="border-l-4 border-green-500 pl-4 py-2">
                  <h4 className="font-bold text-slate-800 mb-2">Operational Management</h4>
                  <p className="text-slate-700 text-sm leading-relaxed">
                    Ensure the smooth operation of resources, courses, and support systems. Monitor platform activities and address issues promptly to maintain service quality.
                  </p>
                </div>

                <div className="border-l-4 border-purple-500 pl-4 py-2">
                  <h4 className="font-bold text-slate-800 mb-2">Quality Assurance</h4>
                  <p className="text-slate-700 text-sm leading-relaxed">
                    Maintain the accuracy, relevance, and quality of all information within your assigned domain. Regular audits and updates are essential to this responsibility.
                  </p>
                </div>

                <div className="border-l-4 border-orange-500 pl-4 py-2">
                  <h4 className="font-bold text-slate-800 mb-2">Enrollment Management</h4>
                  <p className="text-slate-700 text-sm leading-relaxed">
                    Process student enrollments efficiently and accurately. Verify information, approve applications, and ensure students are properly registered in their courses.
                  </p>
                </div>

                <div className="border-l-4 border-teal-500 pl-4 py-2">
                  <h4 className="font-bold text-slate-800 mb-2">Course Oversight</h4>
                  <p className="text-slate-700 text-sm leading-relaxed">
                    Monitor and assist in course management for assigned schools or departments. Work with teachers to ensure courses are properly configured and resourced.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-blue-200">2.3 Daily Task Checklist</h3>
              <div className="bg-slate-50 p-5 rounded-lg">
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700">Review and respond to new support tickets</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700">Check pending student enrollments</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700">Monitor platform activity and error reports</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700">Update resources as needed</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700">Communicate with teachers about course-related matters</span>
                  </div>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Chapter 3: Resource Management */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white">
            <div className="flex items-center gap-3">
              <FileText className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 3</div>
                <CardTitle className="text-2xl">Resource Management</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-green-200">3.1 Understanding Resources</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                Resources are educational materials made available to students and teachers. These can include PDFs, documents, links to external content, video tutorials, reference materials, and more. Effective resource management is crucial for providing value to platform users.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-green-200">3.2 Accessing the Resources Section</h3>
              <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                <p className="font-semibold text-green-900 mb-2">Navigation Path:</p>
                <p className="text-sm text-green-800 font-mono">Dashboard → Resources</p>
              </div>
              <p className="text-slate-700 leading-relaxed mt-4">
                From your dashboard, locate and click on the Resources menu item. This will take you to the resource management interface where you can view all existing resources and add new ones.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-green-200">3.3 Adding New Resources</h3>
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="font-semibold text-slate-800 mb-3">Step-by-Step Process:</p>
                  <ol className="space-y-3">
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[2rem]">Step 1:</span>
                      <span className="text-slate-700">Click the <span className="font-mono bg-white px-2 py-0.5 rounded border">Add Resource</span> button in the Resources section.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[2rem]">Step 2:</span>
                      <span className="text-slate-700">Fill in the required information including resource title, description, category, and target audience.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[2rem]">Step 3:</span>
                      <span className="text-slate-700">Upload the file or enter the URL for external resources.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[2rem]">Step 4:</span>
                      <span className="text-slate-700">Add relevant tags and metadata to help users find the resource easily.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[2rem]">Step 5:</span>
                      <span className="text-slate-700">Review all information for accuracy and click Submit.</span>
                    </li>
                  </ol>
                </div>
                </div>
              </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-green-200">3.4 Editing Existing Resources</h3>
              <p className="text-slate-700 leading-relaxed mb-3">
                Resources may need updates due to outdated information, broken links, or improved content availability. Regular maintenance ensures users always have access to current, high-quality materials.
              </p>
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r">
                <p className="text-sm text-amber-900">
                  <span className="font-semibold">Pro Tip:</span> Schedule regular resource audits (monthly or quarterly) to identify materials that need updating or removal.
                </p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-green-200">3.5 Resource Quality Guidelines</h3>
              <div className="space-y-3">
                <div className="border-l-4 border-green-500 pl-4 py-2">
                  <h4 className="font-semibold text-slate-800">Accuracy</h4>
                  <p className="text-sm text-slate-600">Verify that all information is correct, up-to-date, and from reliable sources.</p>
                </div>
                <div className="border-l-4 border-green-500 pl-4 py-2">
                  <h4 className="font-semibold text-slate-800">Relevance</h4>
                  <p className="text-sm text-slate-600">Ensure resources align with course objectives and student needs.</p>
                </div>
                <div className="border-l-4 border-green-500 pl-4 py-2">
                  <h4 className="font-semibold text-slate-800">Accessibility</h4>
                  <p className="text-sm text-slate-600">Use clear titles, descriptions, and proper categorization for easy discovery.</p>
                </div>
                <div className="border-l-4 border-green-500 pl-4 py-2">
                  <h4 className="font-semibold text-slate-800">Format</h4>
                  <p className="text-sm text-slate-600">Prefer widely compatible formats (PDF, common video formats) and reasonable file sizes.</p>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Chapter 4: Support Ticket System */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-700 text-white">
            <div className="flex items-center gap-3">
              <Ticket className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 4</div>
                <CardTitle className="text-2xl">Support Ticket System</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-purple-200">4.1 Introduction to Support Tickets</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                The support ticket system is your primary tool for managing user inquiries, problems, and requests. It provides a structured way to track, prioritize, and resolve issues efficiently while maintaining a record of all communications.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-purple-200">4.2 Accessing Support Tickets</h3>
              <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
                <p className="font-semibold text-purple-900 mb-2">Navigation Path:</p>
                <p className="text-sm text-purple-800 font-mono">Dashboard → Tickets</p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-purple-200">4.3 Understanding Ticket Priority Levels</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-red-50 border-l-4 border-red-500 rounded-r">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-red-900">Critical / Urgent</p>
                    <p className="text-sm text-red-700">System outages, security issues, or problems preventing access. Response time: Within 1 hour.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-orange-50 border-l-4 border-orange-500 rounded-r">
                  <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-orange-900">High Priority</p>
                    <p className="text-sm text-orange-700">Significant functionality issues affecting multiple users. Response time: Within 4 hours.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded-r">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-yellow-900">Medium Priority</p>
                    <p className="text-sm text-yellow-700">Issues affecting individual users or minor functionality problems. Response time: Within 24 hours.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-green-50 border-l-4 border-green-500 rounded-r">
                  <AlertCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-green-900">Low Priority</p>
                    <p className="text-sm text-green-700">General questions, feature requests, or minor issues. Response time: Within 48 hours.</p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-purple-200">4.4 Responding to Tickets</h3>
              <div className="bg-slate-50 p-4 rounded-lg space-y-4">
                <div>
                  <p className="font-semibold text-slate-800 mb-2">Response Process:</p>
                  <ol className="space-y-2 text-slate-700">
                    <li className="flex gap-2">
                      <span className="font-mono text-purple-600">1.</span>
                      <span>Read the ticket carefully to understand the issue completely.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-mono text-purple-600">2.</span>
                      <span>Check if similar issues have been resolved previously.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-mono text-purple-600">3.</span>
                      <span>Gather any additional information needed from the user.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-mono text-purple-600">4.</span>
                      <span>Provide a clear, helpful response with step-by-step instructions when applicable.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-mono text-purple-600">5.</span>
                      <span>Update the ticket status appropriately (In Progress, Waiting for User, Resolved).</span>
                    </li>
                  </ol>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-purple-200">4.5 Effective Communication in Tickets</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="border border-green-300 bg-green-50 p-4 rounded-lg">
                  <p className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" /> Do
                  </p>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• Be professional and courteous</li>
                    <li>• Use clear, simple language</li>
                    <li>• Provide specific solutions</li>
                    <li>• Follow up when promised</li>
                    <li>• Confirm issue resolution</li>
                  </ul>
                </div>
                <div className="border border-red-300 bg-red-50 p-4 rounded-lg">
                  <p className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Don't
                  </p>
                  <ul className="text-sm text-red-800 space-y-1">
                    <li>• Use jargon or technical terms unnecessarily</li>
                    <li>• Make promises you can't keep</li>
                    <li>• Ignore tickets or delay responses</li>
                    <li>• Close tickets without confirmation</li>
                    <li>• Be dismissive of user concerns</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-purple-200">4.6 Ticket Status Management</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-2 bg-slate-50 rounded">
                  <span className="font-mono text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">New</span>
                  <span className="text-sm text-slate-700">Ticket just submitted, needs initial review</span>
                </div>
                <div className="flex items-center gap-3 p-2 bg-slate-50 rounded">
                  <span className="font-mono text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">In Progress</span>
                  <span className="text-sm text-slate-700">You're actively working on the issue</span>
                </div>
                <div className="flex items-center gap-3 p-2 bg-slate-50 rounded">
                  <span className="font-mono text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">Waiting</span>
                  <span className="text-sm text-slate-700">Awaiting response or action from user</span>
                </div>
                <div className="flex items-center gap-3 p-2 bg-slate-50 rounded">
                  <span className="font-mono text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Resolved</span>
                  <span className="text-sm text-slate-700">Issue fixed and confirmed by user</span>
                </div>
                <div className="flex items-center gap-3 p-2 bg-slate-50 rounded">
                  <span className="font-mono text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">Closed</span>
                  <span className="text-sm text-slate-700">Ticket archived, no further action needed</span>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Chapter 5: Course Management */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
            <div className="flex items-center gap-3">
              <GraduationCap className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 5</div>
                <CardTitle className="text-2xl">Course Management</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-indigo-200">5.1 Understanding Course Structure</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                Courses are the foundation of the educational platform. Each course contains modules, lessons, assignments, and assessments that guide student learning. As a SubAdmin, you'll oversee course creation, organization, and maintenance to ensure a high-quality learning experience.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-indigo-200">5.2 Accessing Course Management</h3>
              <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-lg">
                <p className="font-semibold text-indigo-900 mb-2">Navigation Path:</p>
                <p className="text-sm text-indigo-800 font-mono">Dashboard → Courses</p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-indigo-200">5.3 Creating a New Course</h3>
              <div className="bg-slate-50 p-5 rounded-lg space-y-4">
                <p className="font-semibold text-slate-800 mb-3">Course Creation Workflow:</p>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">1</div>
                    <div>
                      <p className="font-semibold text-slate-800">Basic Information</p>
                      <p className="text-sm text-slate-600">Enter course title, code, description, and category. Choose the appropriate difficulty level and target audience.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">2</div>
                    <div>
                      <p className="font-semibold text-slate-800">Course Details</p>
                      <p className="text-sm text-slate-600">Set duration, credit hours, prerequisites, and learning objectives. Add course thumbnail and promotional materials.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">3</div>
                    <div>
                      <p className="font-semibold text-slate-800">Module Structure</p>
                      <p className="text-sm text-slate-600">Organize content into logical modules and lessons. Define the sequence and any locked content that requires completion of previous modules.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">4</div>
                    <div>
                      <p className="font-semibold text-slate-800">Resources & Materials</p>
                      <p className="text-sm text-slate-600">Attach relevant resources, reading materials, and supplementary content to each module.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">5</div>
                    <div>
                      <p className="font-semibold text-slate-800">Review & Publish</p>
                      <p className="text-sm text-slate-600">Review all information, check for errors, and publish the course or save as draft for further editing.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-indigo-200">5.4 Editing Existing Courses</h3>
              <p className="text-slate-700 leading-relaxed mb-3">
                Courses require regular updates to maintain relevance and accuracy. Navigate to the Courses section, find the course you want to edit, and click the edit icon. Make necessary changes and save. Always notify enrolled students and assigned teachers of significant course modifications.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-indigo-200">5.5 Course Quality Checklist</h3>
              <div className="bg-indigo-50 p-4 rounded-lg">
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Clear learning objectives defined</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Content organized logically and sequentially</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-700">All resources and materials properly attached</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Prerequisites clearly stated</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Assessment methods aligned with objectives</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Teacher assigned and notified</span>
                  </div>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Chapter 6: Assessment Administration */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-orange-600 to-orange-700 text-white">
            <div className="flex items-center gap-3">
              <ClipboardList className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 6</div>
                <CardTitle className="text-2xl">Assessment Administration</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-orange-200">6.1 Types of Assessments</h3>
              <div className="space-y-3">
                <div className="border-l-4 border-orange-500 pl-4 py-2">
                  <h4 className="font-semibold text-slate-800">Quizzes</h4>
                  <p className="text-sm text-slate-600">Short, focused assessments to check understanding of specific topics. Usually auto-graded with immediate feedback.</p>
                </div>
                <div className="border-l-4 border-orange-500 pl-4 py-2">
                  <h4 className="font-semibold text-slate-800">Assignments</h4>
                  <p className="text-sm text-slate-600">Extended tasks requiring analysis, research, or practical application. May require manual grading by teachers.</p>
                </div>
                <div className="border-l-4 border-orange-500 pl-4 py-2">
                  <h4 className="font-semibold text-slate-800">Exams</h4>
                  <p className="text-sm text-slate-600">Comprehensive assessments covering multiple modules or entire courses. May be timed and proctored.</p>
                </div>
                <div className="border-l-4 border-orange-500 pl-4 py-2">
                  <h4 className="font-semibold text-slate-800">Projects</h4>
                  <p className="text-sm text-slate-600">Long-term, complex assessments demonstrating mastery through practical application or creative work.</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-orange-200">6.2 Creating an Assessment</h3>
              <div className="bg-orange-50 border border-orange-200 p-4 rounded-lg mb-4">
                <p className="font-semibold text-orange-900 mb-2">Navigation Path:</p>
                <p className="text-sm text-orange-800 font-mono">Dashboard → Assessment → Create New</p>
              </div>
              <div className="space-y-3">
                <p className="font-semibold text-slate-800">Assessment Configuration:</p>
                <div className="grid md:grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-3 rounded">
                    <p className="text-sm font-semibold text-slate-800 mb-1">Basic Settings</p>
                    <ul className="text-xs text-slate-600 space-y-1">
                      <li>• Assessment title and description</li>
                      <li>• Associated course/module</li>
                      <li>• Assessment type and format</li>
                      <li>• Total points/marks</li>
                    </ul>
                  </div>
                  <div className="bg-slate-50 p-3 rounded">
                    <p className="text-sm font-semibold text-slate-800 mb-1">Timing & Access</p>
                    <ul className="text-xs text-slate-600 space-y-1">
                      <li>• Start and end dates</li>
                      <li>• Time limit (if applicable)</li>
                      <li>• Number of attempts allowed</li>
                      <li>• Access restrictions</li>
                    </ul>
                  </div>
                  <div className="bg-slate-50 p-3 rounded">
                    <p className="text-sm font-semibold text-slate-800 mb-1">Questions & Content</p>
                    <ul className="text-xs text-slate-600 space-y-1">
                      <li>• Question bank or manual entry</li>
                      <li>• Question types (MCQ, essay, etc.)</li>
                      <li>• Point allocation per question</li>
                      <li>• Randomization settings</li>
                    </ul>
                  </div>
                  <div className="bg-slate-50 p-3 rounded">
                    <p className="text-sm font-semibold text-slate-800 mb-1">Grading & Feedback</p>
                    <ul className="text-xs text-slate-600 space-y-1">
                      <li>• Auto-grading rules</li>
                      <li>• Passing score threshold</li>
                      <li>• Feedback display settings</li>
                      <li>• Grade release timing</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-orange-200">6.3 Monitoring Assessment Status</h3>
              <p className="text-slate-700 leading-relaxed mb-3">
                Regularly check assessment status to ensure smooth operation. Monitor submission rates, identify students who haven't submitted, and track grading progress. Use the Assessment dashboard to view analytics and generate reports.
              </p>
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r">
                <p className="text-sm text-amber-900">
                  <span className="font-semibold">Important:</span> Send reminders to students approaching deadlines and notify teachers of pending grading tasks.
                </p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-orange-200">6.4 Assessment Best Practices</h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3 p-2 bg-slate-50 rounded">
                  <span className="text-orange-600 font-bold text-lg">•</span>
                  <span className="text-sm text-slate-700">Ensure clear instructions and expectations are provided</span>
                </div>
                <div className="flex items-start gap-3 p-2 bg-slate-50 rounded">
                  <span className="text-orange-600 font-bold text-lg">•</span>
                  <span className="text-sm text-slate-700">Test assessments before publishing to students</span>
                </div>
                <div className="flex items-start gap-3 p-2 bg-slate-50 rounded">
                  <span className="text-orange-600 font-bold text-lg">•</span>
                  <span className="text-sm text-slate-700">Align assessments with stated learning objectives</span>
                </div>
                <div className="flex items-start gap-3 p-2 bg-slate-50 rounded">
                  <span className="text-orange-600 font-bold text-lg">•</span>
                  <span className="text-sm text-slate-700">Provide reasonable time limits and attempt allowances</span>
                </div>
                <div className="flex items-start gap-3 p-2 bg-slate-50 rounded">
                  <span className="text-orange-600 font-bold text-lg">•</span>
                  <span className="text-sm text-slate-700">Enable feedback to support student learning</span>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Chapter 7: Teacher Course Assignment */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-teal-600 to-teal-700 text-white">
            <div className="flex items-center gap-3">
              <Users className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 7</div>
                <CardTitle className="text-2xl">Teacher Course Assignment</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-teal-200">7.1 Understanding Teacher Assignments</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                Teacher course assignments establish which instructors are responsible for which courses. This assignment determines access permissions, grading responsibilities, and student interaction capabilities. Proper assignment ensures accountability and smooth course operation.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-teal-200">7.2 Accessing Teacher Assignment Interface</h3>
              <div className="bg-teal-50 border border-teal-200 p-4 rounded-lg">
                <p className="font-semibold text-teal-900 mb-2">Navigation Path:</p>
                <p className="text-sm text-teal-800 font-mono">Dashboard → Assign Teacher Courses</p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-teal-200">7.3 Assigning Courses to Teachers</h3>
              <div className="bg-slate-50 p-5 rounded-lg space-y-4">
                <p className="font-semibold text-slate-800">Assignment Process:</p>
                <ol className="space-y-3">
                  <li className="flex gap-3">
                    <span className="font-bold text-teal-600 min-w-[2.5rem]">Step 1:</span>
                    <span className="text-slate-700">Select the teacher from the teacher list or search by name/ID.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-teal-600 min-w-[2.5rem]">Step 2:</span>
                    <span className="text-slate-700">View their current course assignments and teaching load.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-teal-600 min-w-[2.5rem]">Step 3:</span>
                    <span className="text-slate-700">Click "Assign New Course" and select from available courses.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-teal-600 min-w-[2.5rem]">Step 4:</span>
                    <span className="text-slate-700">Set the assignment parameters (start date, role, permissions level).</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-teal-600 min-w-[2.5rem]">Step 5:</span>
                    <span className="text-slate-700">Confirm the assignment. The teacher will receive a notification.</span>
                  </li>
                </ol>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-teal-200">7.4 Managing Class Rosters</h3>
              <p className="text-slate-700 leading-relaxed mb-3">
                Once a teacher is assigned to a course, you can help manage their class roster by adding or removing students, adjusting class sizes, and handling special enrollment cases. Access the specific course under the teacher's profile to manage these settings.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-teal-200">7.5 Assignment Considerations</h3>
              <div className="space-y-3">
                <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded-r">
                  <p className="font-semibold text-blue-900 mb-1">Teacher Qualifications</p>
                  <p className="text-sm text-blue-800">Verify that the teacher has appropriate qualifications and expertise for the assigned course.</p>
                </div>
                <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded-r">
                  <p className="font-semibold text-blue-900 mb-1">Workload Balance</p>
                  <p className="text-sm text-blue-800">Monitor teacher workload to ensure it remains manageable and doesn't affect teaching quality.</p>
                </div>
                <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded-r">
                  <p className="font-semibold text-blue-900 mb-1">Schedule Conflicts</p>
                  <p className="text-sm text-blue-800">Check for timing conflicts if teachers are assigned to multiple courses with overlapping schedules.</p>
                </div>
                <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded-r">
                  <p className="font-semibold text-blue-900 mb-1">Communication</p>
                  <p className="text-sm text-blue-800">Always notify teachers of new assignments well in advance and provide all necessary course materials.</p>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Chapter 8: Student Enrollment */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-pink-600 to-pink-700 text-white">
            <div className="flex items-center gap-3">
              <UserPlus className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 8</div>
                <CardTitle className="text-2xl">Student Enrollment</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-pink-200">8.1 Enrollment Overview</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                Student enrollment is a critical process that grants students access to courses and learning materials. As a SubAdmin, you're responsible for reviewing enrollment requests, verifying student information, and ensuring proper course placement. Efficient enrollment management directly impacts student satisfaction and course accessibility.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-pink-200">8.2 Accessing Enrollment Management</h3>
              <div className="bg-pink-50 border border-pink-200 p-4 rounded-lg">
                <p className="font-semibold text-pink-900 mb-2">Navigation Path:</p>
                <p className="text-sm text-pink-800 font-mono">Dashboard → Student Enrolment</p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-pink-200">8.3 Processing Enrollment Requests</h3>
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="font-semibold text-slate-800 mb-3">Review Checklist:</p>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-pink-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Verify Student Information</p>
                        <p className="text-xs text-slate-600">Check that name, ID number, and contact details are complete and accurate.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-pink-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Check Prerequisites</p>
                        <p className="text-xs text-slate-600">Ensure the student has completed required prerequisite courses.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-pink-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Verify Payment Status</p>
                        <p className="text-xs text-slate-600">Confirm that course fees have been paid or appropriate waivers are in place.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-pink-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Check Course Capacity</p>
                        <p className="text-xs text-slate-600">Ensure the course has available seats and hasn't reached maximum enrollment.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-pink-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Review Academic Standing</p>
                        <p className="text-xs text-slate-600">Verify the student is in good academic standing with no holds on their account.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-pink-200">8.4 Enrolling a New Student</h3>
              <div className="bg-slate-50 p-5 rounded-lg space-y-3">
                <p className="font-semibold text-slate-800">Manual Enrollment Process:</p>
                <ol className="space-y-2 text-slate-700 text-sm">
                  <li className="flex gap-2">
                    <span className="font-mono text-pink-600 font-bold">1.</span>
                    <span>Click the <span className="font-mono bg-white px-2 py-0.5 rounded border text-xs">Enroll New Student</span> button in the Student Enrolment section.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-mono text-pink-600 font-bold">2.</span>
                    <span>Search for the student by name, email, or student ID. If they don't exist in the system, you may need to create their account first.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-mono text-pink-600 font-bold">3.</span>
                    <span>Select the course(s) the student wishes to enroll in from the dropdown menu.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-mono text-pink-600 font-bold">4.</span>
                    <span>Complete any additional required fields (section, payment method, special accommodations).</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-mono text-pink-600 font-bold">5.</span>
                    <span>Review all information carefully for accuracy.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-mono text-pink-600 font-bold">6.</span>
                    <span>Click "Confirm Enrollment" to complete the process. The student will receive a confirmation email.</span>
                  </li>
                </ol>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-pink-200">8.5 Handling Special Enrollment Cases</h3>
              <div className="space-y-3">
                <div className="border-l-4 border-yellow-500 pl-4 py-2 bg-yellow-50">
                  <p className="font-semibold text-yellow-900 mb-1">Late Enrollments</p>
                  <p className="text-sm text-yellow-800">Students enrolling after the start date may need special consideration. Verify with the instructor and ensure the student can catch up on missed content.</p>
                </div>
                <div className="border-l-4 border-purple-500 pl-4 py-2 bg-purple-50">
                  <p className="font-semibold text-purple-900 mb-1">Prerequisite Waivers</p>
                  <p className="text-sm text-purple-800">Some students may request prerequisite waivers. These require approval from the course instructor or academic department before enrollment.</p>
                </div>
                <div className="border-l-4 border-red-500 pl-4 py-2 bg-red-50">
                  <p className="font-semibold text-red-900 mb-1">Overenrollment Requests</p>
                  <p className="text-sm text-red-800">When a course is full, students may petition for overenrollment. Check with the instructor and verify classroom/resource capacity before approving.</p>
                </div>
                <div className="border-l-4 border-blue-500 pl-4 py-2 bg-blue-50">
                  <p className="font-semibold text-blue-900 mb-1">Transfer Credits</p>
                  <p className="text-sm text-blue-800">Students transferring from other institutions may have credits to apply. Verify documentation and consult with academic advisors for proper placement.</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-pink-200">8.6 Unenrollment and Withdrawals</h3>
              <p className="text-slate-700 leading-relaxed mb-3">
                Students may need to withdraw from courses for various reasons. Process these requests promptly, check the withdrawal policy for refund eligibility, update records appropriately, and notify relevant parties (teacher, academic office, billing).
              </p>
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r">
                <p className="text-sm text-red-900">
                  <span className="font-semibold">Critical Note:</span> Always document the reason for withdrawal and obtain necessary approvals before processing. Some withdrawals may have financial or academic standing implications.
                </p>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Chapter 9: Best Practices & Guidelines */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 9</div>
                <CardTitle className="text-2xl">Best Practices & Guidelines</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-emerald-200">9.1 Professional Communication Standards</h3>
              <div className="space-y-4">
                <div className="bg-emerald-50 p-4 rounded-lg">
                  <p className="font-semibold text-emerald-900 mb-3">Communication Principles:</p>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <span className="text-emerald-600 font-bold text-xl">•</span>
                      <div>
                        <p className="font-semibold text-slate-800">Clarity and Precision</p>
                        <p className="text-sm text-slate-600">Use clear, unambiguous language. Avoid jargon unless you're certain the recipient understands it.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-emerald-600 font-bold text-xl">•</span>
                      <div>
                        <p className="font-semibold text-slate-800">Professionalism</p>
                        <p className="text-sm text-slate-600">Maintain a courteous, respectful tone in all interactions regardless of the situation.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-emerald-600 font-bold text-xl">•</span>
                      <div>
                        <p className="font-semibold text-slate-800">Timeliness</p>
                        <p className="text-sm text-slate-600">Respond to queries within established timeframes. Set expectations if resolution will take longer.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-emerald-600 font-bold text-xl">•</span>
                      <div>
                        <p className="font-semibold text-slate-800">Empathy</p>
                        <p className="text-sm text-slate-600">Acknowledge concerns and frustrations. Show understanding while working toward solutions.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-emerald-200">9.2 Data Quality and Accuracy</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                The integrity of platform data is paramount. Inaccurate information can lead to serious problems for students, teachers, and administrators. Always double-check entries, verify sources, and maintain consistency across all records.
              </p>
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="font-semibold text-slate-800 mb-3">Quality Assurance Checklist:</p>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mt-1 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Review all uploads for errors before publishing</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mt-1 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Cross-reference information with official sources</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mt-1 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Use standardized naming conventions and formats</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mt-1 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Document any changes made to existing records</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mt-1 flex-shrink-0" />
                    <span className="text-sm text-slate-700">Conduct regular audits of your assigned content areas</span>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-emerald-200">9.3 Privacy and Data Protection</h3>
              <div className="bg-red-50 border-2 border-red-300 p-4 rounded-lg mb-3">
                <p className="font-bold text-red-900 mb-2 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Critical Privacy Requirements
                </p>
                <p className="text-sm text-red-800 mb-3">
                  You have access to sensitive personal information. Protecting student and teacher data is both a legal requirement and an ethical obligation.
                </p>
                <div className="space-y-2 text-sm text-red-900">
                  <p>• Never share login credentials or access with unauthorized individuals</p>
                  <p>• Do not discuss student information in public or unsecured channels</p>
                  <p>• Follow all institutional data protection policies and regulations</p>
                  <p>• Report any suspected data breaches immediately to your supervisor</p>
                  <p>• Use secure connections when accessing the platform remotely</p>
                  <p>• Log out of the system when stepping away from your workstation</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-emerald-200">9.4 Time Management and Prioritization</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="border-2 border-emerald-300 rounded-lg p-4">
                  <p className="font-semibold text-emerald-900 mb-3">High Priority Tasks</p>
                  <ul className="text-sm text-slate-700 space-y-1">
                    <li>• Critical support tickets</li>
                    <li>• System outages or errors</li>
                    <li>• Urgent enrollment issues</li>
                    <li>• Assessment problems near deadlines</li>
                    <li>• Security or privacy concerns</li>
                  </ul>
                </div>
                <div className="border-2 border-blue-300 rounded-lg p-4">
                  <p className="font-semibold text-blue-900 mb-3">Regular Maintenance Tasks</p>
                  <ul className="text-sm text-slate-700 space-y-1">
                    <li>• Resource updates and uploads</li>
                    <li>• Routine enrollment processing</li>
                    <li>• Standard support ticket responses</li>
                    <li>• Content quality reviews</li>
                    <li>• Administrative reporting</li>
                  </ul>
                </div>
              </div>
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r mt-4">
                <p className="text-sm text-blue-900">
                  <span className="font-semibold">Pro Tip:</span> Start each day by reviewing urgent items, then allocate time blocks for routine tasks. Use the platform's notification system to stay aware of time-sensitive issues.
                </p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-emerald-200">9.5 Continuous Improvement</h3>
              <p className="text-slate-700 leading-relaxed mb-3">
                The most effective SubAdmins are those who continuously seek to improve their skills and processes. Stay informed about platform updates, learn from experienced colleagues, and actively seek feedback on your work.
              </p>
              <div className="space-y-2">
                <div className="bg-slate-50 p-3 rounded-lg">
                  <p className="font-semibold text-slate-800 text-sm mb-1">Keep Learning</p>
                  <p className="text-xs text-slate-600">Attend training sessions, read platform documentation updates, and explore new features as they're released.</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg">
                  <p className="font-semibold text-slate-800 text-sm mb-1">Document Solutions</p>
                  <p className="text-xs text-slate-600">Keep notes on how you resolved complex issues. This builds your knowledge base and helps with similar future problems.</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg">
                  <p className="font-semibold text-slate-800 text-sm mb-1">Share Knowledge</p>
                  <p className="text-xs text-slate-600">Collaborate with other SubAdmins, share best practices, and contribute to team knowledge resources.</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg">
                  <p className="font-semibold text-slate-800 text-sm mb-1">Seek Feedback</p>
                  <p className="text-xs text-slate-600">Regularly ask supervisors and users for feedback on your performance and identify areas for improvement.</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-emerald-200">9.6 Handling Difficult Situations</h3>
              <div className="space-y-3">
                <div className="border-l-4 border-orange-500 pl-4 py-2">
                  <p className="font-semibold text-slate-800 mb-1">Frustrated Users</p>
                  <p className="text-sm text-slate-600">Remain calm and empathetic. Acknowledge their frustration, focus on solutions, and escalate if necessary.</p>
                </div>
                <div className="border-l-4 border-orange-500 pl-4 py-2">
                  <p className="font-semibold text-slate-800 mb-1">Unclear Requirements</p>
                  <p className="text-sm text-slate-600">Ask clarifying questions before proceeding. It's better to seek clarification than to make incorrect assumptions.</p>
                </div>
                <div className="border-l-4 border-orange-500 pl-4 py-2">
                  <p className="font-semibold text-slate-800 mb-1">System Limitations</p>
                  <p className="text-sm text-slate-600">Be honest about what the system can and cannot do. Offer alternative solutions or workarounds when possible.</p>
                </div>
                <div className="border-l-4 border-orange-500 pl-4 py-2">
                  <p className="font-semibold text-slate-800 mb-1">Conflicting Instructions</p>
                  <p className="text-sm text-slate-600">Consult with your supervisor or primary admin before acting. Document the conflict for future reference.</p>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Chapter 10: Support & Resources */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-cyan-600 to-cyan-700 text-white">
            <div className="flex items-center gap-3">
              <HelpCircle className="w-7 h-7" />
              <div>
                <div className="text-sm font-medium opacity-90">Chapter 10</div>
                <CardTitle className="text-2xl">Support & Resources</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-cyan-200">10.1 Getting Help When You Need It</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                No one expects you to know everything immediately. When you encounter situations you're unsure about, it's important to seek help rather than guessing. Your success as a SubAdmin depends on knowing when and how to ask for assistance.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-cyan-200">10.2 Primary Support Channels</h3>
              <div className="space-y-3">
                <div className="bg-cyan-50 border-l-4 border-cyan-500 p-4 rounded-r">
                  <p className="font-semibold text-cyan-900 mb-2">Primary Administrator</p>
                  <p className="text-sm text-cyan-800 mb-2">Your direct supervisor for policy questions, approval requests, and escalated issues.</p>
                  <p className="text-xs font-mono bg-white px-2 py-1 rounded inline-block">Contact: admin@platform.com</p>
                </div>
                <div className="bg-cyan-50 border-l-4 border-cyan-500 p-4 rounded-r">
                  <p className="font-semibold text-cyan-900 mb-2">Technical Support Team</p>
                  <p className="text-sm text-cyan-800 mb-2">For platform bugs, technical errors, or system issues beyond your control.</p>
                  <p className="text-xs font-mono bg-white px-2 py-1 rounded inline-block">Portal: Support Tickets → Technical Category</p>
                </div>
                <div className="bg-cyan-50 border-l-4 border-cyan-500 p-4 rounded-r">
                  <p className="font-semibold text-cyan-900 mb-2">SubAdmin Team Channel</p>
                  <p className="text-sm text-cyan-800 mb-2">Peer support for sharing experiences, asking questions, and collaborative problem-solving.</p>
                  <p className="text-xs font-mono bg-white px-2 py-1 rounded inline-block">Access via team communication platform</p>
                </div>
                <div className="bg-cyan-50 border-l-4 border-cyan-500 p-4 rounded-r">
                  <p className="font-semibold text-cyan-900 mb-2">Platform Documentation</p>
                  <p className="text-sm text-cyan-800 mb-2">Comprehensive guides, FAQs, and tutorials for platform features and procedures.</p>
                  <p className="text-xs font-mono bg-white px-2 py-1 rounded inline-block">Access: Help Menu → Documentation</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-cyan-200">10.3 When to Escalate Issues</h3>
              <div className="bg-amber-50 p-4 rounded-lg">
                <p className="font-semibold text-amber-900 mb-3">Escalation Guidelines:</p>
                <div className="space-y-2 text-sm text-amber-900">
                  <p>✓ Issues beyond your permission level or expertise</p>
                  <p>✓ Situations involving potential legal or compliance concerns</p>
                  <p>✓ User complaints about other staff members</p>
                  <p>✓ System errors affecting multiple users</p>
                  <p>✓ Requests for policy exceptions or special accommodations</p>
                  <p>✓ Security or privacy breach concerns</p>
                  <p>✓ Any situation where you're unsure of the correct action</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-cyan-200">10.4 Frequently Asked Questions</h3>
              <div className="space-y-4">
                <div className="border border-slate-200 rounded-lg p-4">
                  <p className="font-semibold text-slate-800 mb-2">Q: What do I do if I make a mistake?</p>
                  <p className="text-sm text-slate-600">A: Document what happened, assess the impact, take immediate corrective action if possible, and inform your supervisor. Mistakes are learning opportunities, and prompt, honest reporting is appreciated.</p>
                </div>
                <div className="border border-slate-200 rounded-lg p-4">
                  <p className="font-semibold text-slate-800 mb-2">Q: How do I handle requests I don't have permission to fulfill?</p>
                  <p className="text-sm text-slate-600">A: Explain to the user that the request requires higher-level approval, escalate it to the appropriate authority, and follow up with the user once a decision is made.</p>
                </div>
                <div className="border border-slate-200 rounded-lg p-4">
                  <p className="font-semibold text-slate-800 mb-2">Q: What if a user is unhappy with my response?</p>
                  <p className="text-sm text-slate-600">A: Listen to their concerns, review your decision to ensure it was correct, offer to escalate if they remain dissatisfied, and document the interaction. Stay professional regardless of their tone.</p>
                </div>
                <div className="border border-slate-200 rounded-lg p-4">
                  <p className="font-semibold text-slate-800 mb-2">Q: How often should I check for new tickets and enrollments?</p>
                  <p className="text-sm text-slate-600">A: Check at least 3-4 times daily during business hours. Critical issues may require immediate attention, so enable notifications for urgent items.</p>
                </div>
                <div className="border border-slate-200 rounded-lg p-4">
                  <p className="font-semibold text-slate-800 mb-2">Q: Can I modify platform settings or features?</p>
                  <p className="text-sm text-slate-600">A: Only modify settings within your assigned scope of responsibility. System-wide changes require primary admin approval. When in doubt, ask first.</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-cyan-200">10.5 Additional Resources</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-cyan-600" />
                    Documentation Library
                  </p>
                  <p className="text-xs text-slate-600">Access detailed guides for every platform feature and administrative function.</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-600" />
                    Policy Manual
                  </p>
                  <p className="text-xs text-slate-600">Official policies governing platform usage, data handling, and administrative procedures.</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4 text-cyan-600" />
                    Training Videos
                  </p>
                  <p className="text-xs text-slate-600">Step-by-step video tutorials covering common tasks and workflows.</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-cyan-600" />
                    FAQ Database
                  </p>
                  <p className="text-xs text-slate-600">Searchable database of common questions and their solutions.</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-cyan-200">10.6 Your Feedback Matters</h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                As a SubAdmin working directly with the platform daily, your insights are valuable for improving systems and processes. If you identify recurring issues, have suggestions for improvements, or notice areas where additional training would be helpful, please share this feedback with your supervisor or through the designated feedback channels.
              </p>
              <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-r">
                <p className="text-sm text-green-900">
                  <span className="font-semibold">Remember:</span> This guide is your companion throughout your SubAdmin journey. Reference it whenever you need clarification, and don't hesitate to suggest updates or additions based on your experience.
                </p>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Closing Card */}
        <Card className="border-2 border-blue-200 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardContent className="text-center py-12">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-blue-600" />
            <h2 className="text-3xl font-bold text-slate-800 mb-4">You're Ready to Begin!</h2>
            <p className="text-lg text-slate-600 mb-6 max-w-2xl mx-auto">
              Congratulations on completing the SubAdmin Guide. You now have the knowledge and resources to excel in your role. Remember that experience comes with practice, and support is always available when you need it.
            </p>
            <div className="bg-white p-6 rounded-lg max-w-xl mx-auto">
              <p className="text-sm text-slate-700 mb-4">
                <span className="font-semibold">Quick Reference:</span> Bookmark this guide for easy access anytime you need to review procedures or verify processes.
              </p>
              <p className="text-xs text-slate-500">
                Last Updated: December 2025 | Version 1.0<br />
                For updates to this guide or additional support, contact admin@platform.com
              </p>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}