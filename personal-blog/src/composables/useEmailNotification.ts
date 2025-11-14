import { supabase } from '@/lib/supabaseClient'

/**
 * 发送新评论邮件通知
 */
export async function notifyNewComment(
  commentId: number,
  postId: string,
  authorId: string
): Promise<void> {
  try {
    // 创建通知记录
    const { error } = await supabase.from('comment_notifications').insert({
      comment_id: commentId,
      post_id: postId,
      author_id: authorId,
      email_sent: false,
    })

    if (error) {
      console.error('Failed to create notification:', error)
      return
    }

    // 这里可以调用 Supabase Edge Function 或第三方邮件服务
    // 例如：await supabase.functions.invoke('send-email', { body: { ... } })
    // 或者使用 Resend、SendGrid 等服务

    // 暂时只记录通知，实际发送需要配置邮件服务
    console.log('Comment notification created:', { commentId, postId, authorId })
  } catch (err) {
    console.error('Unexpected error in notifyNewComment:', err)
  }
}

/**
 * 订阅更新通知
 */
export async function subscribeToUpdates(email: string, userId?: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('subscriptions').upsert(
      {
        email,
        user_id: userId || null,
        is_active: true,
        subscribed_at: new Date().toISOString(),
        unsubscribed_at: null,
      },
      {
        onConflict: 'email',
      }
    )

    if (error) {
      console.error('Failed to subscribe:', error)
      return false
    }

    return true
  } catch (err) {
    console.error('Unexpected error in subscribeToUpdates:', err)
    return false
  }
}

/**
 * 取消订阅
 */
export async function unsubscribeFromUpdates(email: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('subscriptions')
      .update({
        is_active: false,
        unsubscribed_at: new Date().toISOString(),
      })
      .eq('email', email)

    if (error) {
      console.error('Failed to unsubscribe:', error)
      return false
    }

    return true
  } catch (err) {
    console.error('Unexpected error in unsubscribeFromUpdates:', err)
    return false
  }
}

