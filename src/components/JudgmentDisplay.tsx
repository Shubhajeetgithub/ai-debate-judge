import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Scale } from "lucide-react";

interface JudgmentDisplayProps {
  judgment: {
    side_a_score: number;
    side_b_score: number;
    winner: string;
    justification: string;
    created_at: string;
  };
}

const JudgmentDisplay = ({ judgment }: JudgmentDisplayProps) => {
  const winnerText =
    judgment.winner === "side_a"
      ? "Side A Wins!"
      : judgment.winner === "side_b"
      ? "Side B Wins!"
      : "It's a Tie!";

  const winnerColor =
    judgment.winner === "side_a"
      ? "text-side-a"
      : judgment.winner === "side_b"
      ? "text-side-b"
      : "text-primary";

  return (
    <Card className="bg-gradient-to-br from-primary/5 via-accent/5 to-background">
      <CardHeader className="text-center pb-6">
        <div className="flex justify-center mb-4">
          <div className="relative">
            <Trophy className="h-16 w-16 text-primary animate-pulse" />
            <Scale className="h-8 w-8 text-accent absolute -bottom-2 -right-2" />
          </div>
        </div>
        <CardTitle className="text-3xl mb-2">
          <span className={winnerColor}>{winnerText}</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          AI Judgment Rendered on {new Date(judgment.created_at).toLocaleString()}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-side-a">Side A</span>
              <Badge variant="secondary">{judgment.side_a_score}/100</Badge>
            </div>
            <Progress
              value={judgment.side_a_score}
              className="h-3"
              style={{
                backgroundColor: "hsl(var(--side-a-soft))",
              }}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-side-b">Side B</span>
              <Badge variant="secondary">{judgment.side_b_score}/100</Badge>
            </div>
            <Progress
              value={judgment.side_b_score}
              className="h-3"
              style={{
                backgroundColor: "hsl(var(--side-b-soft))",
              }}
            />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AI Judge's Justification</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground leading-relaxed whitespace-pre-wrap">
              {judgment.justification}
            </p>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
};

export default JudgmentDisplay;
