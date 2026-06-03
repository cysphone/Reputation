"use client";

import { useState } from "react";
import { Send, Bot, User, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function CopilotPanel({ workspaceId }: { workspaceId: string }) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I am your BrandScope AI Copilot. Ask me anything about your brand visibility, trust metrics, risk levels, or competitor comparison gaps."
    }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    const userMsg = query;
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setQuery("");
    setLoading(true);

    try {
      const response = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMsg, workspaceId })
      });
      const data = await response.json();
      
      if (data.reply) {
        setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: "I encountered an issue processing that query. Please try again." }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: "assistant", content: "Failed to connect to AI Copilot. Please check your network connection." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-border bg-card shadow-lg flex flex-col h-[500px]">
      <CardHeader className="pb-3 border-b border-border bg-muted/20">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          BrandScope Copilot
        </CardTitle>
        <CardDescription className="text-xs">
          Conversational reputation intelligence. Ask about your score factors.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 text-xs leading-relaxed ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Bot className="h-3.5 w-3.5 text-primary" />
              </div>
            )}
            <div
              className={`p-3 rounded-lg max-w-[80%] ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground font-medium"
                  : "bg-muted/50 border border-border text-muted-foreground"
              }`}
            >
              {msg.content}
            </div>
            {msg.role === "user" && (
              <div className="h-6 w-6 rounded-md bg-muted border border-border flex items-center justify-center shrink-0">
                <User className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 text-xs justify-start items-center">
            <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0 animate-pulse">
              <Bot className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground bg-muted/30 p-2.5 rounded-lg">
              <Loader2 className="h-3 w-3 animate-spin text-primary" />
              <span>Analyzing workspace metrics...</span>
            </div>
          </div>
        )}
      </CardContent>
      
      <form onSubmit={handleSubmit} className="p-3 border-t border-border bg-muted/10 flex gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask Copilot e.g., Why is my AI visibility low?"
          className="flex-1 text-xs h-9 bg-background/50 border-border focus-visible:ring-1 focus-visible:ring-primary focus-visible:ring-offset-0"
        />
        <Button type="submit" size="icon" className="h-9 w-9 shrink-0" disabled={loading}>
          <Send className="h-3.5 w-3.5" />
        </Button>
      </form>
    </Card>
  );
}
