"use client";

import { Code } from "lucide-react";
import ToolLayout from "../../components/ToolLayout";
import SchemaMarkupGenerator from "../../../frontend/components/SchemaMarkupGenerator";

export default function SchemaMarkupGeneratorPage() {
  return (
    <ToolLayout
      title="Schema Markup Generator"
      description="Create structured data markup for better search engine visibility and rich snippets"
      icon={Code}
      gradient="from-purple-500 to-indigo-500"
    >
      <SchemaMarkupGenerator />
    </ToolLayout>
  );
}