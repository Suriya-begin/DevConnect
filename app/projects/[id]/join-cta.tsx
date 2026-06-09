'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { cancelJoinRequest, requestToJoin } from '@/actions/join.actions';
import { Button } from '@/components/ui/button';

type Props = {
  projectId: string;
  signedIn: boolean;
  isOwner: boolean;
  isMember: boolean;
  hasPendingRequest: boolean;
};

export default function JoinCta(props: Props) {
  const [loading, setLoading] = useState(false);
  const [hasPendingRequest, setHasPendingRequest] = useState(props.hasPendingRequest);

  const disabledReason = useMemo(() => {
    if (!props.signedIn) return 'Sign in to request access.';
    if (props.isOwner) return 'You own this project.';
    if (props.isMember) return 'You are already a member.';
    return null;
  }, [props.isMember, props.isOwner, props.signedIn]);

  async function onRequest() {
    setLoading(true);
    const res = await requestToJoin(props.projectId);
    setLoading(false);
    if (!res.success) {
      toast.error('Could not request to join', { description: String(res.error) });
      return;
    }
    setHasPendingRequest(true);
    toast.success('Request sent', { description: 'The project owner will review it.' });
  }

  async function onCancel() {
    setLoading(true);
    const res = await cancelJoinRequest(props.projectId);
    setLoading(false);
    if (!res.success) {
      toast.error('Could not cancel request', { description: String(res.error) });
      return;
    }
    setHasPendingRequest(false);
    toast.message('Request cancelled');
  }

  if (disabledReason) {
    return (
      <Button className="w-full" variant="secondary" disabled>
        {disabledReason}
      </Button>
    );
  }

  if (hasPendingRequest) {
    return (
      <Button className="w-full" variant="secondary" onClick={onCancel} disabled={loading}>
        {loading ? 'Cancelling…' : 'Cancel join request'}
      </Button>
    );
  }

  return (
    <Button className="w-full" onClick={onRequest} disabled={loading}>
      {loading ? 'Sending…' : 'Request to Join'}
    </Button>
  );
}

