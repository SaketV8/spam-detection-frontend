"use client";

import { useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

interface HistoryItem {
  id: string;
  message: string;
  label: "spam" | "ham";
}

const App: React.FC = () => {
  const [message, setMessage] = useState<string>("");
  const [result, setResult] = useState<"spam" | "ham" | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  // const [feedbackGiven, setFeedbackGiven] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleCheckSpam = async () => {
    if (!message.trim()) {
      toast.warning("Write Some Message to Check Spam");
      return;
    }

    setResult(null);
    setConfidence(null);
    setIsLoading(true);

    try {
      // const res = await fetch("http://localhost:8000/check-spam", {
      const res = await fetch(
        "http://localhost:8000/check-spam-with-confidence",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        }
      );

      const data: { label: "spam" | "ham"; confidence: number } =
        await res.json();
      // const data: { label: "spam" | "ham" } = { label: "ham" };
      const detectedLabel = data.label;
      const confidencePercent = data.confidence;

      setResult(detectedLabel);
      setConfidence(confidencePercent);
      // setFeedbackGiven(false);

      setHistory((prev) => [
        { id: Date.now().toString(), message, label: detectedLabel },
        ...prev,
      ]);
    } catch (error) {
      console.error("Error checking spam:", error);
      toast.error("Error checking spam:" + error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearTextArea = async () => {
    setMessage("");
    setResult(null);
    setConfidence(null);
    toast.success("Message cleared !!");
  };

  // const handleFeedback = (userLabel: "spam" | "ham") => {
  //   setFeedbackGiven(true);
  //   console.log("User feedback:", userLabel);
  //   toast("User feedback: " + userLabel);
  //   // Optional: POST feedback to backend
  // };

  const handleDelete = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMessageChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b p-4">
        <h1 className="text-2xl font-bold text-center">Spam Detector</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 container max-w-2xl mx-auto p-6 space-y-6">
        {/* Input Section */}
        <section className="space-y-4">
          <Textarea
            placeholder="Enter your message here..."
            value={message}
            onChange={handleMessageChange}
            className="max-h-52 overflow-y-auto"
          />
          <div className="flex gap-8">
            <Button onClick={handleCheckSpam} disabled={isLoading}>
              {isLoading ? <Spinner /> : null}
              {isLoading ? "Checking..." : "Check Spam"}
            </Button>
            <Button
              variant="destructive"
              onClick={handleClearTextArea}
              disabled={isLoading}
            >
              Clear
            </Button>
          </div>

          {result && (
            <div className="text-center mt-4">
              <p className="text-lg">
                Detected as:{" "}
                <span
                  className={cn(
                    "font-semibold",
                    result === "spam" ? "text-red-600" : "text-green-600"
                  )}
                >
                  {result.toUpperCase()}
                </span>{" "}
                Confidence:{" "}
                <span
                  className={cn(
                    "font-semibold",
                    result === "spam" ? "text-red-600" : "text-green-600"
                  )}
                >
                  {confidence?.toFixed(2) + "%"}
                </span>
              </p>
            </div>
          )}
        </section>

        {/* Feedback Section */}
        {/* {result && !feedbackGiven && (
          <section className="text-center space-x-4">
            <p className="mb-2">Was this detection correct?</p>
            <Button variant="secondary" onClick={() => handleFeedback("spam")}>
              Spam
            </Button>
            <Button variant="secondary" onClick={() => handleFeedback("ham")}>
              Ham
            </Button>
          </section>
        )} */}

        <Separator />

        {/* History Section */}
        <section>
          <h2 className="text-xl font-semibold mb-4">History</h2>
          {history.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No messages checked yet.
            </p>
          )}

          <div className="space-y-3">
            {history.map((item) => (
              <Card key={item.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="truncate max-w-[70%]">
                    {item.message.length > 60
                      ? item.message.slice(0, 60) + "..."
                      : item.message}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-sm font-medium px-2 py-1 rounded",
                        item.label === "spam"
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      )}
                    >
                      {item.label.toUpperCase()}
                    </span>
                    <Button
                      // variant="ghost"
                      variant="outline"
                      className="text-red-500"
                      size="sm"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        View Full Message
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="">
                      <DialogHeader>
                        <DialogTitle>Full Message</DialogTitle>
                      </DialogHeader>
                      <p className="whitespace-pre-wrap mt-2 sm:max-w-md max-h-[80vh] overflow-y-auto">
                        {item.message}
                      </p>
                      <DialogFooter className="sm:justify-end">
                        <DialogClose asChild>
                          <Button type="button">Close</Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
        <Toaster />
      </main>

      {/* Footer */}
      <footer className="border-t text-center py-4 text-sm text-muted-foreground">
        © 2025 Spam Detector
      </footer>
    </div>
  );
};

export default App;
