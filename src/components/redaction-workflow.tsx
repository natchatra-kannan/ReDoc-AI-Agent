"use client";

import { useState, useMemo, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { redactDocument } from "@/actions/redact";
import { cn } from "@/lib/utils";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { 
  UploadCloud, 
  FileText, 
  Download, 
  AlertCircle, 
  Loader2, 
  Sparkles, 
  Quote, 
  ClipboardList, 
  BookLock, 
  RefreshCcw, 
  Lock, 
  KeyRound
} from "lucide-react";
import Image from "next/image";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";

type Status = "idle" | "preview" | "redacting" | "success" | "error";
type LLMOption = "GPT-3.5" | "LLaMA" | "Gemma 2";
type AnonymizationReport = { category: string; count: number }[];

export default function RedactionWorkflow() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [llm, setLlm] = useState<LLMOption>("GPT-3.5");
  const [generateSummary, setGenerateSummary] = useState(false);
  const [generateAnonymizationReport, setGenerateAnonymizationReport] = useState(false);
  const [customRedactionRules, setCustomRedactionRules] = useState("");
  const [revealPassword, setRevealPassword] = useState("");
  const [progress, setProgress] = useState(0);
  const [redactedContent, setRedactedContent] = useState<string | null>(null);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [summary, setSummary] = useState<string | null>(null);
  const [anonymizationReport, setAnonymizationReport] = useState<AnonymizationReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Modal state for revealing
  const [isRevealModalOpen, setIsRevealModalOpen] = useState(false);
  const [pendingRevealId, setPendingRevealId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setStatus("preview");
      setError(null);
      setRedactedContent(null);
      setSummary(null);
      setAnonymizationReport(null);
      setMappings({});
      setRevealedIds(new Set());
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [], "image/*": [], "text/plain": [] },
    maxFiles: 1,
  });

  const filePreview = useMemo(() => {
    if (!file) return null;
    const url = URL.createObjectURL(file);
    if (file.type.startsWith("image/")) {
      return <Image src={url} alt="Preview" width={500} height={700} className="rounded-md object-contain max-h-[70vh]" />;
    }
    if (file.type === "application/pdf") {
      return <iframe src={url} className="w-full h-[70vh] rounded-md border" title="PDF Preview" />;
    }
    return (
      <div className="flex flex-col items-center justify-center text-center p-4">
        <FileText className="h-16 w-16 text-muted-foreground" />
        <p className="mt-2 font-medium">{file.name}</p>
      </div>
    );
  }, [file]);

  const handleRedact = async () => {
    if (!file) return;

    setStatus("redacting");
    setProgress(30);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("llm", llm);
    if (user) {
      formData.append("userId", user.uid);
      if (generateSummary) formData.append("generateSummary", "true");
      if (generateAnonymizationReport) formData.append("generateAnonymizationReport", "true");
      if (customRedactionRules) formData.append("customRedactionRules", customRedactionRules);
    }
    
    const interval = setInterval(() => {
        setProgress(p => (p < 90 ? p + 5 : p));
    }, 500);

    try {
      const result = await redactDocument(formData);
      clearInterval(interval);
      setProgress(100);

      if (result.success) {
        setRedactedContent(result.redactedContent!);
        setMappings(result.mappings || {});
        setSummary(result.summary || null);
        setAnonymizationReport(result.anonymizationReport || null);
        setStatus("success");
        toast({
          title: "Redaction Complete",
          description: "Your document has been successfully processed.",
        });
      } else {
        throw new Error(result.error);
      }
    } catch (e: any) {
      clearInterval(interval);
      setError(e.message || "An unknown error occurred.");
      setStatus("error");
      toast({
        variant: "destructive",
        title: "Processing Failed",
        description: e.message || "Please try again.",
      });
    }
  };

  const handleDownload = () => {
    if (!redactedContent) return;
    const blob = new Blob([redactedContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `redacted-${file?.name}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const resetWorkflow = () => {
    setFile(null);
    setStatus('idle');
    setRedactedContent(null);
    setSummary(null);
    setAnonymizationReport(null);
    setMappings({});
    setRevealedIds(new Set());
    setError(null);
    setProgress(0);
    setGenerateSummary(false);
    setGenerateAnonymizationReport(false);
    setCustomRedactionRules("");
    setRevealPassword("");
    setPasswordInput("");
  }

  const handleRevealClick = (id: string) => {
    if (!revealPassword) {
      toast({
        variant: "destructive",
        title: "Password Required",
        description: "Please enter a reveal password in the settings before redacting to enable this feature.",
      });
      return;
    }
    setPendingRevealId(id);
    setPasswordInput("");
    setIsRevealModalOpen(true);
  };

  const verifyPasswordAndReveal = () => {
    if (passwordInput === revealPassword) {
      if (pendingRevealId) {
        setRevealedIds(prev => {
          const next = new Set(prev);
          next.add(pendingRevealId);
          return next;
        });
        toast({
          title: "Information Revealed",
          description: "The original text is now visible.",
        });
      }
      setIsRevealModalOpen(false);
      setPasswordInput("");
      setPendingRevealId(null);
    } else {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "Incorrect password.",
      });
    }
  };

  const renderRedactedContent = () => {
    if (!redactedContent) return null;

    // Pattern to match [[REDACTED_N]]
    const parts = redactedContent.split(/(\[\[REDACTED_\d+\]\])/);

    return parts.map((part, index) => {
      const match = part.match(/\[\[REDACTED_(\d+)\]\]/);
      if (match) {
        const placeholderId = part; // e.g. [[REDACTED_0]]
        const numericId = match[1]; // e.g. 0
        const labelId = `REDACTED_${numericId}`; // e.g. REDACTED_0
        
        // Robust lookup: check for [[REDACTED_0]] or REDACTED_0 as keys
        const originalText = mappings[placeholderId] || mappings[labelId] || "[MISSING DATA]";
        const isRevealed = revealedIds.has(placeholderId);

        return (
          <span
            key={index}
            onClick={() => !isRevealed && handleRevealClick(placeholderId)}
            className={cn(
              "cursor-pointer transition-all duration-300 mx-1",
              isRevealed 
                ? "bg-green-100 dark:bg-green-900/30 px-1.5 py-0.5 rounded border border-green-200 text-foreground" 
                : "redacted-pii hover:opacity-80 px-2 min-w-[40px] inline-block align-middle"
            )}
            title={isRevealed ? "Original Text" : "Click to reveal (Password required)"}
          >
            {isRevealed ? originalText : "[REDACTED]"}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        {status === "idle" && (
          <div
            {...getRootProps()}
            className={cn(
              "electric-border flex flex-col items-center justify-center p-12 text-center border-2 border-dashed rounded-lg cursor-pointer transition-colors hover:border-primary",
               isDragActive && "active border-primary bg-accent/50"
            )}
          >
            <input {...getInputProps()} />
            <UploadCloud className="h-12 w-12 text-muted-foreground" />
            <p className="mt-4 font-semibold text-lg">Drag & drop a file here, or click to select</p>
            <p className="text-muted-foreground mt-1 text-sm">Supports PDF, images, and text files</p>
          </div>
        )}

        {(status === "preview" || status === "success") && file && (
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold">Original Document</h3>
                {status === "success" && (
                   <Button variant="ghost" size="sm" onClick={resetWorkflow}>
                     <RefreshCcw className="h-4 w-4 mr-2" /> Start Over
                   </Button>
                )}
              </div>
              <div className="p-4 border rounded-lg bg-muted/20 min-h-[300px] flex items-center justify-center">
                {filePreview}
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">{status === 'success' ? 'Processed Results' : 'Redaction Settings'}</h3>
              {status === "preview" && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label className="text-sm font-bold">Select AI Model</Label>
                    <RadioGroup value={llm} onValueChange={(value: LLMOption) => setLlm(value)}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="GPT-3.5" id="llm-gpt" />
                        <Label htmlFor="llm-gpt">GPT-3.5 (Fast & Efficient)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="LLaMA" id="llm-llama" />
                        <Label htmlFor="llm-llama">LLaMA (Advanced Reasoning)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Gemma 2" id="llm-gemma" />
                        <Label htmlFor="llm-gemma">Gemma 2 (Secure & Precise)</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Lock className="h-4 w-4 text-primary" />
                      <Label htmlFor="reveal-password" className="text-sm font-bold">Reveal Password</Label>
                    </div>
                    <Input 
                      id="reveal-password"
                      type="password"
                      placeholder="Set password for later unmasking..."
                      value={revealPassword}
                      onChange={(e) => setRevealPassword(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground italic">Required if you want to selectively unmask words after processing.</p>
                  </div>
                  
                  {user ? (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <div className="flex items-center space-x-3">
                               <Sparkles className="h-5 w-5 text-primary" />
                               <div>
                                    <Label htmlFor="summary-switch" className="font-semibold">AI Content Summary</Label>
                                    <p className="text-xs text-muted-foreground italic">Summarizes document context.</p>
                               </div>
                            </div>
                            <Switch id="summary-switch" checked={generateSummary} onCheckedChange={setGenerateSummary} />
                        </div>
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <div className="flex items-center space-x-3">
                               <ClipboardList className="h-5 w-5 text-primary" />
                               <div>
                                    <Label htmlFor="report-switch" className="font-semibold">Anonymization Report</Label>
                                    <p className="text-xs text-muted-foreground italic">Logs what was redacted.</p>
                               </div>
                            </div>
                            <Switch id="report-switch" checked={generateAnonymizationReport} onCheckedChange={setGenerateAnonymizationReport} />
                        </div>
                        <div className="rounded-lg border p-3">
                            <div className="flex items-center space-x-3 mb-2">
                               <BookLock className="h-5 w-5 text-primary" />
                               <div>
                                    <Label htmlFor="custom-rules" className="font-semibold">Custom Redaction Rules</Label>
                                    <p className="text-xs text-muted-foreground italic">List keywords to redact (one per line).</p>
                               </div>
                            </div>
                            <Textarea 
                                id="custom-rules"
                                placeholder="e.g. Project SecretName"
                                value={customRedactionRules}
                                onChange={(e) => setCustomRedactionRules(e.target.value)}
                                className="mt-2"
                            />
                        </div>
                    </div>
                  ) : (
                    <Alert className="bg-primary/5">
                      <Sparkles className="h-4 w-4" />
                      <AlertTitle>Unlock Premium Features</AlertTitle>
                      <AlertDescription>Log in to use AI Summaries, Reports, and Custom Rules.</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-2">
                    <Button onClick={handleRedact} className="w-full h-12 text-lg">Process Now</Button>
                    <Button onClick={resetWorkflow} variant="outline" className="h-12">Cancel</Button>
                  </div>
                </div>
              )}
               {status === "success" && redactedContent && (
                 <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {summary && (
                      <div className="p-4 border-l-4 border-primary bg-primary/5 rounded-r-lg">
                        <div className="flex items-start">
                          <Quote className="h-5 w-5 mr-3 text-primary flex-shrink-0" />
                          <div>
                            <h4 className="font-bold text-sm uppercase tracking-wider text-primary">Document Summary</h4>
                            <p className="text-sm italic">{summary}</p>
                          </div>
                        </div>
                      </div>
                    )}
                    {anonymizationReport && anonymizationReport.length > 0 && (
                        <div className="space-y-2 border rounded-lg p-3">
                            <h4 className="font-bold text-sm uppercase tracking-wider text-primary flex items-center">
                                <ClipboardList className="h-4 w-4 mr-2" />
                                PII Detection Report
                            </h4>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="h-8 py-0">Category</TableHead>
                                        <TableHead className="h-8 py-0 text-right">Instances</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {anonymizationReport.map(item => (
                                        <TableRow key={item.category} className="h-8">
                                            <TableCell className="py-1">{item.category}</TableCell>
                                            <TableCell className="py-1 text-right">{item.count}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                    <div className="p-4 border rounded-lg bg-card min-h-[300px] overflow-auto max-h-[70vh] whitespace-pre-wrap font-mono text-sm leading-relaxed select-text">
                        {renderRedactedContent()}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button onClick={handleDownload} className="w-full"><Download className="mr-2 h-4 w-4" /> Download Result</Button>
                      <Button onClick={resetWorkflow} variant="outline" className="w-full">Process Another</Button>
                    </div>
                </div>
              )}
            </div>
          </div>
        )}

        {status === "redacting" && (
          <div className="flex flex-col items-center justify-center p-12 text-center space-y-6">
            <Loader2 className="h-16 w-16 text-primary animate-spin" />
            <div>
                <p className="font-bold text-xl">Protecting your data...</p>
                <p className="text-muted-foreground text-sm">Our AI is scanning for sensitive information.</p>
            </div>
            <Progress value={progress} className="w-full max-w-sm" />
          </div>
        )}

        {status === "error" && (
            <div className="flex flex-col items-center justify-center p-12 text-center">
                <AlertCircle className="h-12 w-12 text-destructive" />
                <p className="mt-4 font-semibold text-lg">Processing Error</p>
                <Alert variant="destructive" className="mt-4 max-w-md text-left">
                    <AlertTitle>Something went wrong</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
                <Button onClick={resetWorkflow} className="mt-6" variant="outline">Back to Upload</Button>
            </div>
        )}
      </CardContent>

      {/* Reveal Password Dialog */}
      <Dialog open={isRevealModalOpen} onOpenChange={setIsRevealModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" />
              Reveal Hidden Content
            </DialogTitle>
            <DialogDescription>
              Enter the password you set before processing to unmask this information.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              type="password"
              placeholder="Password..."
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && verifyPasswordAndReveal()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRevealModalOpen(false)}>Cancel</Button>
            <Button onClick={verifyPasswordAndReveal}>Reveal Content</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
