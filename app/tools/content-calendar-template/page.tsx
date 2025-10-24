"use client";

import { useState } from "react";
import { Calendar, Plus, Trash2, Save, Download } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

type ContentItem = {
  id: string;
  date: string;
  title: string;
  type: string;
  platform: string;
  status: "planned" | "in-progress" | "published";
  notes: string;
};

export default function ContentCalendarTemplate() {
  const [month, setMonth] = useState<number>(new Date().getMonth());
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [newItem, setNewItem] = useState<Partial<ContentItem>>({
    id: "",
    date: "",
    title: "",
    type: "blog",
    platform: "website",
    status: "planned",
    notes: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const contentTypes = ["blog", "social", "video", "email", "podcast", "infographic", "other"];
  const platforms = ["website", "instagram", "facebook", "twitter", "linkedin", "youtube", "tiktok", "email", "other"];
  const statusOptions = ["planned", "in-progress", "published"];

  // Generate days in month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfMonth = getFirstDayOfMonth(year, month);

  // Month navigation
  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  // Content item management
  const addContentItem = () => {
    if (!newItem.title || !newItem.date) return;

    const item: ContentItem = {
      id: Date.now().toString(),
      date: newItem.date || "",
      title: newItem.title || "",
      type: newItem.type || "blog",
      platform: newItem.platform || "website",
      status: newItem.status as "planned" | "in-progress" | "published" || "planned",
      notes: newItem.notes || "",
    };

    setContentItems([...contentItems, item]);
    setNewItem({
      id: "",
      date: "",
      title: "",
      type: "blog",
      platform: "website",
      status: "planned",
      notes: "",
    });
  };

  const updateContentItem = (id: string) => {
    if (!newItem.title || !newItem.date) return;

    setContentItems(
      contentItems.map((item) =>
        item.id === id
          ? {
              ...item,
              date: newItem.date || item.date,
              title: newItem.title || item.title,
              type: newItem.type || item.type,
              platform: newItem.platform || item.platform,
              status: newItem.status as "planned" | "in-progress" | "published" || item.status,
              notes: newItem.notes || item.notes,
            }
          : item
      )
    );

    setNewItem({
      id: "",
      date: "",
      title: "",
      type: "blog",
      platform: "website",
      status: "planned",
      notes: "",
    });
    setEditingId(null);
  };

  const editContentItem = (id: string) => {
    const item = contentItems.find((item) => item.id === id);
    if (item) {
      setNewItem({ ...item });
      setEditingId(id);
    }
  };

  const deleteContentItem = (id: string) => {
    setContentItems(contentItems.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setNewItem({
        id: "",
        date: "",
        title: "",
        type: "blog",
        platform: "website",
        status: "planned",
        notes: "",
      });
    }
  };

  const getItemsForDate = (date: string) => {
    return contentItems.filter((item) => item.date === date);
  };

  // Export calendar as CSV
  const exportCalendar = () => {
    if (contentItems.length === 0) return;

    const headers = ["Date", "Title", "Type", "Platform", "Status", "Notes"];
    const csvContent = [
      headers.join(","),
      ...contentItems.map((item) => 
        [
          item.date,
          `"${item.title.replace(/"/g, '""')}"`,
          item.type,
          item.platform,
          item.status,
          `"${item.notes.replace(/"/g, '""')}"`
        ].join(",")
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `content-calendar-${year}-${month + 1}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Format date as YYYY-MM-DD
  const formatDate = (year: number, month: number, day: number) => {
    return `${year}-${(month + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planned": return "bg-yellow-100 text-yellow-800";
      case "in-progress": return "bg-blue-100 text-blue-800";
      case "published": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "blog": return "📝";
      case "social": return "📱";
      case "video": return "🎥";
      case "email": return "📧";
      case "podcast": return "🎙️";
      case "infographic": return "📊";
      default: return "📄";
    }
  };

  return (
    <ToolLayout
      title="Content Calendar Template"
      description="Simple planning tool for content schedules"
      icon={Calendar}
      gradient="from-green-500 to-teal-500"
    >
      <div className="space-y-6">
        {/* Calendar Header */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Content Calendar</h2>
            <div className="flex space-x-2">
              <button
                onClick={exportCalendar}
                className="flex items-center px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                disabled={contentItems.length === 0}
              >
                <Download className="w-4 h-4 mr-1" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center mb-6">
            <button
              onClick={prevMonth}
              className="px-3 py-1 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              &lt; Prev
            </button>
            <h3 className="text-lg font-medium">
              {monthNames[month]} {year}
            </h3>
            <button
              onClick={nextMonth}
              className="px-3 py-1 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Next &gt;
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="text-center font-medium p-2 bg-gray-50">
                {day}
              </div>
            ))}
            
            {/* Empty cells for days before the first day of month */}
            {Array.from({ length: firstDayOfMonth }).map((_, index) => (
              <div key={`empty-${index}`} className="h-24 p-1 bg-gray-50 border border-gray-100"></div>
            ))}
            
            {/* Calendar days */}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const dateStr = formatDate(year, month, day);
              const dayItems = getItemsForDate(dateStr);
              
              return (
                <div 
                  key={day} 
                  className={`h-24 p-1 border border-gray-200 overflow-hidden ${
                    new Date().toISOString().split('T')[0] === dateStr ? 'bg-blue-50' : 'bg-white'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">{day}</span>
                    <button
                      onClick={() => {
                        setNewItem({
                          ...newItem,
                          date: dateStr,
                        });
                      }}
                      className="text-blue-500 hover:text-blue-700"
                      title="Add content for this date"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {dayItems.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        onClick={() => editContentItem(item.id)}
                        className={`text-xs p-1 rounded cursor-pointer truncate ${getStatusColor(item.status)}`}
                        title={item.title}
                      >
                        {getTypeIcon(item.type)} {item.title}
                      </div>
                    ))}
                    {dayItems.length > 2 && (
                      <div className="text-xs text-gray-500">
                        +{dayItems.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Content Form */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? "Edit Content Item" : "Add New Content"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                value={newItem.date || ""}
                onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={newItem.title || ""}
                onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                placeholder="Content title"
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content Type
              </label>
              <select
                value={newItem.type || "blog"}
                onChange={(e) => setNewItem({ ...newItem, type: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {contentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Platform
              </label>
              <select
                value={newItem.platform || "website"}
                onChange={(e) => setNewItem({ ...newItem, platform: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {platforms.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform.charAt(0).toUpperCase() + platform.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={newItem.status || "planned"}
                onChange={(e) => setNewItem({ ...newItem, status: e.target.value as any })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={newItem.notes || ""}
                onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                placeholder="Additional details, keywords, etc."
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                rows={3}
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end space-x-2">
            {editingId && (
              <button
                onClick={() => {
                  setEditingId(null);
                  setNewItem({
                    id: "",
                    date: "",
                    title: "",
                    type: "blog",
                    platform: "website",
                    status: "planned",
                    notes: "",
                  });
                }}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              onClick={editingId ? () => updateContentItem(editingId) : addContentItem}
              disabled={!newItem.title || !newItem.date}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-300"
            >
              <Save className="w-4 h-4 mr-1" />
              {editingId ? "Update" : "Add"} Content
            </button>
          </div>
        </div>

        {/* Content List */}
        {contentItems.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Content List</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Platform
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {contentItems
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {item.date}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">
                          {item.title}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {getTypeIcon(item.type)} {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {item.platform.charAt(0).toUpperCase() + item.platform.slice(1)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(item.status)}`}>
                            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => editContentItem(item.id)}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteContentItem(item.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}