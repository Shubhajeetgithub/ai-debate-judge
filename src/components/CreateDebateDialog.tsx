import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface CreateDebateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDebateCreated: (debateId: string) => void;
}

const CreateDebateDialog = ({
  open,
  onOpenChange,
  onDebateCreated,
}: CreateDebateDialogProps) => {
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [format, setFormat] = useState("one_on_one");
  const [limitation, setLimitation] = useState("argument_limited");
  const [argumentLimit, setArgumentLimit] = useState("5");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .single();

      if (!profile) throw new Error("Profile not found");

      const { data: debate, error: debateError } = await supabase
        .from("debates")
        .insert({
          topic,
          description,
          format: format as any,
          limitation: limitation as any,
          argument_limit: parseInt(argumentLimit),
          created_by: profile.id,
        })
        .select()
        .single();

      if (debateError) throw debateError;

      const { error: participantError } = await supabase
        .from("debate_participants")
        .insert({
          debate_id: debate.id,
          user_id: profile.id,
          side: "side_a" as any,
        });

      if (participantError) throw participantError;

      toast({ title: "Debate created successfully!" });
      onDebateCreated(debate.id);
      
      setTopic("");
      setDescription("");
      setFormat("one_on_one");
      setLimitation("argument_limited");
      setArgumentLimit("5");
    } catch (error: any) {
      toast({
        title: "Error creating debate",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Debate</DialogTitle>
          <DialogDescription>
            Set up a new debate topic and rules
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="topic">Debate Topic</Label>
            <Input
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Should AI replace human judges?"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide additional context..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="format">Format</Label>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger id="format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="one_on_one">1-on-1</SelectItem>
                  <SelectItem value="team">Team</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="limitation">Limitation</Label>
              <Select value={limitation} onValueChange={setLimitation}>
                <SelectTrigger id="limitation">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="argument_limited">Argument Limit</SelectItem>
                  <SelectItem value="time_limited">Time Limit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {limitation === "argument_limited" && (
            <div className="space-y-2">
              <Label htmlFor="argumentLimit">Arguments per Side</Label>
              <Input
                id="argumentLimit"
                type="number"
                min="1"
                max="20"
                value={argumentLimit}
                onChange={(e) => setArgumentLimit(e.target.value)}
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Debate"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateDebateDialog;
