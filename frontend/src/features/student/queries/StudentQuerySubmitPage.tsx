import React, { useState, useMemo } from "react";
import { Button, Chip } from "@heroui/react";
import {
  HeroChevronUpIcon as ChevronUp,
  HeroHelpCircleIcon as HelpCircle,
  HeroPlusIcon as Plus,
} from "../../../components/common/HeroIcons";
import { getSession } from "../../../lib/auth";
import { useStudentQueriesQuery, useSubmitStudentQueryMutation } from "./queries.queries";
import { SubmitQueryDTO } from "./queries.types";
import { SubmitQueryCard, StudentQueriesDataView } from "./components";

export default function StudentQuerySubmitPage() {
  const { user } = getSession();
  const { data: dbDoubts = [], isLoading } = useStudentQueriesQuery();
  const submitMutation = useSubmitStudentQueryMutation();
  const [showMobileForm, setShowMobileForm] = useState(true);

  const stats = useMemo(() => {
    const pending = dbDoubts.filter((d) => d.status === "PENDING").length;
    const resolved = dbDoubts.filter((d) => d.status === "RESOLVED").length;
    return { total: dbDoubts.length, pending, resolved };
  }, [dbDoubts]);

  const handleQuerySubmit = (dto: SubmitQueryDTO, onSuccess: () => void) => {
    submitMutation.mutate(dto, {
      onSuccess: () => {
        onSuccess();
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Page Header & Quick Summary */}
      <div className="pb-3.5 border-b border-slate-200/80 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Ask Your Teachers
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Send your lecture or worksheet doubts and view step-by-step teacher answers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Chip size="sm" variant="flat" className="bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 font-bold text-xs font-mono">
            Total: {stats.total}
          </Chip>
          <Chip size="sm" variant="flat" className="bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 font-bold text-xs font-mono">
            Pending: {stats.pending}
          </Chip>
          <Chip size="sm" variant="flat" className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-bold text-xs font-mono">
            Answered: {stats.resolved}
          </Chip>

          <Button
            size="sm"
            variant="flat"
            onPress={() => setShowMobileForm((prev) => !prev)}
            startContent={showMobileForm ? <ChevronUp className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            className="lg:hidden bg-meraki-teal/10 text-meraki-teal font-bold rounded-xl text-xs font-heading cursor-pointer ml-auto"
          >
            {showMobileForm ? "Hide Form" : "Ask Doubt"}
          </Button>
        </div>
      </div>

      {/* Main Grid: Left = Form, Right = Doubts Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className={`lg:col-span-1 ${showMobileForm ? "block" : "hidden lg:block"}`}>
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
