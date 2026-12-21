import { PageHeader } from "@/components/ui/PageHeader";
import { ChatPanel } from "@/components/chat/ChatPanel";

export default function ChatbotPage() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="OSCAR Chatbot"
        subtitle="ChatGPT-style UI with a local knowledge base (no external AI APIs)."
      />
      <ChatPanel />
    </div>
  );
}

