import { useEffect } from 'react';
import { supabase } from '@/db/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

type RealtimeCallback = () => void;

/**
 * Hook to subscribe to real-time changes on a table
 * Automatically refreshes data when changes occur
 */
export function useRealtimeSubscription(
  table: string,
  onUpdate: RealtimeCallback,
  filter?: { column: string; value: string }
) {
  useEffect(() => {
    let channel: RealtimeChannel;

    const setupSubscription = () => {
      const channelName = filter 
        ? `${table}-${filter.column}-${filter.value}`
        : `${table}-changes`;

      channel = supabase.channel(channelName);

      // Subscribe to all changes (INSERT, UPDATE, DELETE)
      const subscription = channel.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
          filter: filter ? `${filter.column}=eq.${filter.value}` : undefined,
        },
        (payload) => {
          console.log(`Realtime change detected in ${table}:`, payload);
          onUpdate();
        }
      );

      subscription.subscribe((status) => {
        console.log(`Subscription status for ${table}:`, status);
      });
    };

    setupSubscription();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [table, onUpdate, filter]);
}

/**
 * Hook to subscribe to multiple tables at once
 */
export function useMultipleRealtimeSubscriptions(
  subscriptions: Array<{ table: string; onUpdate: RealtimeCallback; filter?: { column: string; value: string } }>
) {
  useEffect(() => {
    const channels: RealtimeChannel[] = [];

    subscriptions.forEach(({ table, onUpdate, filter }) => {
      const channelName = filter 
        ? `${table}-${filter.column}-${filter.value}`
        : `${table}-changes`;

      const channel = supabase.channel(channelName);

      channel.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
          filter: filter ? `${filter.column}=eq.${filter.value}` : undefined,
        },
        (payload) => {
          console.log(`Realtime change detected in ${table}:`, payload);
          onUpdate();
        }
      ).subscribe();

      channels.push(channel);
    });

    return () => {
      channels.forEach(channel => {
        supabase.removeChannel(channel);
      });
    };
  }, [subscriptions]);
}

/**
 * Hook to listen for notification changes for a specific user
 */
export function useNotificationSubscription(userId: string | undefined, onNewNotification: RealtimeCallback) {
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`notifications-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('New notification received:', payload);
          onNewNotification();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, onNewNotification]);
}
