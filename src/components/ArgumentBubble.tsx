import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";

interface ArgumentBubbleProps {
  argument: {
    id: string;
    content: string;
    side: string;
    round_number: number;
    created_at: string;
    profiles: {
      username: string;
    };
  };
  side: "side_a" | "side_b";
}

const ArgumentBubble = ({ argument, side }: ArgumentBubbleProps) => {
  const bgColor = side === "side_a" ? "bg-side-a-soft" : "bg-side-b-soft";
  const borderColor = side === "side_a" ? "border-side-a/20" : "border-side-b/20";

  return (
    <Card className={`${bgColor} ${borderColor} border-2`}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="font-semibold text-sm">
              {argument.profiles?.username || "Anonymous"}
            </span>
          </div>
          <Badge variant="outline">Round {argument.round_number}</Badge>
        </div>
        <p className="text-foreground leading-relaxed">{argument.content}</p>
        <p className="text-xs text-muted-foreground mt-3">
          {new Date(argument.created_at).toLocaleString()}
        </p>
      </div>
    </Card>
  );
};

export default ArgumentBubble;
