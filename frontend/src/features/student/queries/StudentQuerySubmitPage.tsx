import React from "react";
import { HelpCircle } from "lucide-react";
import { getSession } from "../../../lib/auth";
import { useStudentQueriesQuery, useSubmitStudentQueryMutation } from "./queries.queries";
import { SubmitQueryDTO } from "./queries.types";
import { SubmitQueryCard, StudentQueriesDataView } from "./components";

export default function StudentQuerySubmitPage() {
  const { user } = getSession();
  const { data: dbDoubts = [], isLoading } = useStudentQueriesQuery();
  const submitMutation = useSubmitStudentQueryMutation();

  const handleQuerySubmit = (dto: SubmitQueryDTO, onSuccess: () => void) => {
    submitMutation.mutate(dto, {
      onSuccess: () => {
        onSuccess();
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="pb-4 border-b border-meraki-border dark:border-zinc-800">
        <h1 className="text-xl sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight flex items-center gap-2.5 font-heading">
          <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
            <HelpCircle className="w-5 h-5" />
          </div>
          Ask Your Teachers
        </h1>
        <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
          Got stuck on a tricky question from today's lecture or practice sheet? Send it over, and your teachers will walk you through the solution step by step.
        </p>
      </div>

      {/* Main Grid: Left = Form, Right = Doubts Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <SubmitQueryCard
            userRollNo={user?.rollNo || "101"}
            userClassName={user?.className || "10th"}
            userName={user?.name || "Student"}
            isSubmitting={submitMutation.isPending}
            onSubmit={handleQuerySubmit}
          />
        </div>

        <div className="lg:col-span-2">
          <StudentQueriesDataView doubts={dbDoubts} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
