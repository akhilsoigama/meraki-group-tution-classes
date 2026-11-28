import React from "react";
import { InfoCircleIcon } from "@heroui/shared-icons";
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
      <div className="pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <InfoCircleIcon fill="currentColor" width={20} height={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Ask Your Teachers
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Got stuck on a tricky question from today's lecture or practice sheet? Send it over, and your teachers will walk you through the solution step by step.
            </p>
          </div>
        </div>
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
