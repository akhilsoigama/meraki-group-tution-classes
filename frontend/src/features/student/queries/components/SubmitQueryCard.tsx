import React, { useState, useRef } from "react";
import { Card, CardBody, Button } from "@heroui/react";
import { Plus, SendFilledIcon, Camera } from "@heroui/shared-icons";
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
  const [photoUrl, setPhotoUrl] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        toast.error("Image should be less than 3MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
        toast.success("Problem photo attached!");
      };
      reader.readAsDataURL(file);
    }
  };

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
      urgency === "URGENT" ? "[⚡ URGENT]" : "",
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
      setPhotoUrl("");
      setUrgency("NORMAL");
      setFormErrors({});
    });
  };

  return (
    <Card className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border shadow-2xs lg:sticky lg:top-20">
      <CardBody className="p-5 sm:p-6">
        <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white flex items-center gap-2 mb-4 font-heading">
          <Plus fill="currentColor" className="w-4 h-4 text-meraki-teal" /> Ask a New Question
        </h2>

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
              label="Page & Question Ref"
              value={pageRef}
              onValueChange={setPageRef}
              placeholder="e.g. Page 142, Q5"
            />
          </div>

          {/* Priority / Urgency Toggle */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading">
              Priority Urgency
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUrgency("NORMAL")}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer font-heading ${
                  urgency === "NORMAL"
                    ? "bg-meraki-teal/10 border-meraki-teal text-meraki-teal dark:bg-teal-950/40"
                    : "bg-slate-50 border-slate-200 text-zinc-500 dark:bg-zinc-800 dark:border-zinc-700"
                }`}
              >
                Normal Doubt
              </button>
              <button
                type="button"
                onClick={() => setUrgency("URGENT")}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer font-heading ${
                  urgency === "URGENT"
                    ? "bg-rose-50 border-rose-500 text-rose-600 dark:bg-rose-950/40"
                    : "bg-slate-50 border-slate-200 text-zinc-500 dark:bg-zinc-800 dark:border-zinc-700"
                }`}
              >
                ⚡ Urgent (Test Tomorrow)
              </button>
            </div>
          </div>

          {/* Photo / Screenshot Attachment */}
          <div className="p-3 rounded-xl border border-dashed border-meraki-border dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/40">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoSelect}
            />
            {photoUrl ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src={photoUrl}
                    alt="Doubt Preview"
                    className="w-12 h-12 object-cover rounded-lg border border-slate-200 dark:border-zinc-700"
                  />
                  <div>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold font-mono block">
                      Photo Attached ✓
                    </span>
                    <span className="text-[10px] text-zinc-400">Ready to send with doubt</span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="light"
                  color="danger"
                  className="text-xs font-bold cursor-pointer"
                  onPress={() => setPhotoUrl("")}
                >
                  Remove
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="flat"
                startContent={<Camera fill="currentColor" className="w-3.5 h-3.5 text-meraki-teal" />}
                className="w-full text-xs font-bold text-meraki-teal bg-meraki-teal/10 hover:bg-meraki-teal/20 rounded-lg cursor-pointer font-heading"
                onPress={() => fileInputRef.current?.click()}
              >
                Attach Question Photo / Screenshot
              </Button>
            )}
          </div>

          <CommonTextarea
            label="Detailed Question"
            required
            value={questionText}
            onValueChange={setQuestionText}
            placeholder="Write question statement, numerical problem, or where you got stuck..."
            rows={4}
            errorMessage={formErrors.question}
          />

          <Button
            type="submit"
            isLoading={isSubmitting}
            startContent={!isSubmitting && <SendFilledIcon className="w-4 h-4" />}
            className="w-full bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl shadow-xs text-xs font-heading cursor-pointer h-10"
          >
            Submit Question
          </Button>
        </form>
      </CardBody>
    </Card>
  );
};
