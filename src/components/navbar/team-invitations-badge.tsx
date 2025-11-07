"use client";

import { Mail, Check, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { useTeamInvitations } from "@/hooks/teams/use-team-invitations";
import { useTeams } from "@/hooks/teams/use-teams";

export function TeamInvitationsBadge() {
  const { pendingInvitations, acceptInvitation, declineInvitation } =
    useTeamInvitations();
  const { switchTeam } = useTeams();

  const handleAccept = async (invitationId: string) => {
    try {
      const teamId = await acceptInvitation(invitationId);
      await switchTeam(teamId);
    } catch (error) {
      console.error("Error accepting invitation:", error);
    }
  };

  const handleDecline = async (invitationId: string) => {
    try {
      await declineInvitation(invitationId);
    } catch (error) {
      console.error("Error declining invitation:", error);
    }
  };

  if (pendingInvitations.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Mail className="h-5 w-5" />
          {pendingInvitations.length > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center"
            >
              {pendingInvitations.length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Team Invitations</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {pendingInvitations.map((invitation) => (
          <DropdownMenuItem
            key={invitation.id}
            className="flex flex-col items-start p-3 cursor-default"
            onSelect={(e) => e.preventDefault()}
          >
            <div className="flex w-full justify-between items-start mb-2">
              <div>
                <p className="font-medium">{invitation.teamName}</p>
                <p className="text-xs text-muted-foreground">
                  Invited by {invitation.inviterName}
                </p>
              </div>
              <Badge variant="secondary">{invitation.role}</Badge>
            </div>
            <div className="flex gap-2 w-full">
              <Button
                size="sm"
                className="flex-1"
                onClick={() => handleAccept(invitation.id)}
              >
                <Check className="h-4 w-4 mr-1" />
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => handleDecline(invitation.id)}
              >
                <X className="h-4 w-4 mr-1" />
                Decline
              </Button>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
