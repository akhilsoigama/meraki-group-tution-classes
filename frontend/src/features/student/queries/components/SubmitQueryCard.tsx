import React, { useState } from "react";
import { Card, CardHeader, CardBody, Divider, Button, Tabs, Tab, Chip } from "@heroui/react";
import {
  HeroPlusIcon as Plus,
  HeroSendIcon as Send,
  HeroZapIcon as Zap,
} from "../../../../components/common/HeroIcons";
import { toast } from "sonner";
import { CommonInput, CommonSelect, CommonTextarea } from "../../../../components/common";
import { createQuerySchema } from "../queries.schema";
import { SubmitQueryDTO } from "../queries.types";

interface SubmitQueryCardProps {
  userRollNo?: string;
  userClassName?: string;
  userName?: string;
  isSubmitting: boolean;
  onSubmit: (dto: SubmitQueryDTO, onSuccessCallback: () => void) => void;
}

export const SubmitQueryCard: React.FC<SubmitQueryCardProps> = ({
  userRollNo = "101",
  userClassName = "10th",
  userName = "Student",
  isSubmitting,
  onSubmit,
}) => {
  const [subject, setSubject] = useState("Mathematics");
  const [chapter, setChapter] = useState("");
  const [pageRef, setPageRef] = useState("");
  const [urgency, setUrgency] = useState<"NORMAL" | "URGENT">("NORMAL");
  const [questionText, setQuestionText] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const subjectOptions = [
    { value: "Mathematics", label: "Mathematics" },
    { value: "Science", label: "Science (Physics / Chem)" },
    { value: "Social Science", label: "Social Science (S.S)" },
    { value: "English", label: "English" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const validation = createQuerySchema.safeParse({
      subject,
      chapter,
      question: questionText,
    });

    if (!validation.success) {
      const errs: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field) errs[String(field)] = issue.message;
      });
      setFormErrors(errs);
      toast.error(validation.error.issues[0]?.message || "Validation failed");
      return;
    }

    const formattedQuestion = [
      chapter.trim() ? `[${chapter.trim()}]` : "",
      pageRef.trim() ? `[Ref: ${pageRef.trim()}]` : "",
      urgency === "URGENT" ? "[URGENT]" : "",
      questionText.trim(),
    ]
      .filter(Boolean)
      .join(" ");

    const payload: SubmitQueryDTO = {
      rollNo: userRollNo,
      className: userClassName,
      subject,
      question: formattedQuestion,
      studentName: userName,
    };

    onSubmit(payload, () => {
      setQuestionText("");
      setChapter("");
      setPageRef("");
      setUrgency("NORMAL");
      setFormErrors({});
    });
  };

  return (
    <Card
      shadow="sm"
      radius="lg"
      className="bg-meraki-surface dark:bg-zinc-900 border-none lg:sticky lg:top-20"
    >
      <CardHeader className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white flex items-center gap-2 font-heading">
          <span className="w-6 h-6 rounded-lg bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal flex items-center justify-center">
            <Plus className="w-3.5 h-3.5" />
          </span>
          Ask a New Doubt
        </h2>
        <Chip
          size="sm"
          variant="flat"
          className="bg-slate-100 dark:bg-zinc-800 text-meraki-muted dark:text-zinc-300 font-mono text-[11px] h-6"
        >
          {userClassName}
        </Chip>
      </CardHeader>

      <Divider className="bg-slate-100 dark:bg-zinc-800" />

      <CardBody className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <CommonSelect
            label="Subject"
            required
            options={subjectOptions}
            value={subject}
            onValueChange={setSubject}
            placeholder="Select Subject"
            errorMessage={formErrors.subject}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CommonInput
              label="Chapter / Topic"
              value={chapter}
              onValueChange={setChapter}
              placeholder="e.g. Ch 2: Polynomials"
              errorMessage={formErrors.chapter}
            />

            <CommonInput
              label="Page / Q. No."
              value={pageRef}
              onValueChange={setPageRef}
              placeholder="e.g. Page 42, Q5"
            />
          </div>

          {/* HeroUI Priority Tabs */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading block">
              Priority
            </label>
            <Tabs
              fullWidth
              aria-label="Doubt priority"
              selectedKey={urgency}
              onSelectionChange={(key) => setUrgency(key as "NORMAL" | "URGENT")}
              size="sm"
              variant="solid"
              classNames={{
                tabList: "bg-slate-100 dark:bg-zinc-800 p-1 rounded-xl",
                cursor:
                  urgency === "URGENT"
                    ? "bg-rose-500 rounded-lg shadow-xs"
                    : "bg-meraki-teal rounded-lg shadow-xs",
                tab: "h-8 text-xs font-bold font-heading",
                tabContent:
                  "group-data-[selected=true]:text-white text-meraki-muted dark:text-zinc-400 flex items-center gap-1.5",
              }}
            >
              <Tab key="NORMAL" title="Normal" />
              <Tab
                key="URGENT"
                title={
                  <span className="inline-flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" />
                    Urgent
                  </span>
                }
              />
            </Tabs>
          </div>

          <div className="space-y-1">
            <CommonTextarea
              label="Your Question"
              required
              value={questionText}
              onValueChange={setQuestionText}
              placeholder="Write the full question or the step where you got stuck..."
              rows={4}
              maxLength={1000}
              errorMessage={formErrors.question}
            />
            <div className="flex items-center justify-between text-[11px] text-meraki-muted dark:text-zinc-400 px-0.5">
              <span>Min 10 characters</span>
              <span className="font-mono">{questionText.length}/1000</span>
            </div>
          </div>

          <Button
            type="submit"
            isLoading={isSubmitting}
            startContent={!isSubmitting && <Send className="w-4 h-4" />}
            className="w-full bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl shadow-xs text-xs font-heading cursor-pointer h-10"
          >
            Submit Doubt
          </Button>
        </form>
      </CardBody>
    </Card>
  );
};
