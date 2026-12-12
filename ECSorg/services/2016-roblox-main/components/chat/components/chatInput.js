import styles from "./chatMenu.module.css";
import {sendMessage, startOneToOneConversation, updateTypingStatus} from "../../../services/chat";
import {useRef, useState} from "react";
import chatStore from "../chatStore";
import authentication from "../../../stores/authentication";

const ChatInput = props => {
  const store = chatStore.useContainer();
  const auth = authentication.useContainer();
  const {locked, setLocked, conversationId, addCreatedMessage, user} = props;
  const inputRef = useRef(null);
  const [error, setError] = useState(null);
  const typingState = useRef({
    sentAt: 0,
    timer: null,
    broadcastTypingTimer: null,
  });

  const stopTypingUpdates = () => {
    if (typingState.current.broadcastTypingTimer) {
      clearInterval(typingState.current.broadcastTypingTimer);
      typingState.current.broadcastTypingTimer = null;
    }
    if (typingState.current.timer) {
      clearTimeout(typingState.current.timer);
      typingState.current.timer = null;
    }
  };

  const send = async event => {
    if (event.key !== 'Enter') {
      if (locked) return;
      setError(null);
      if (conversationId) {
        if (typingState.current.timer) {
          clearTimeout(typingState.current.timer);
        }
        typingState.current.timer = setTimeout(() => {
          clearInterval(typingState.current.broadcastTypingTimer);
          typingState.current.broadcastTypingTimer = null;
        }, 3000);

        if (!typingState.current.broadcastTypingTimer) {
          const updateStatus = () => {
            updateTypingStatus({
              conversationId,
              isTyping: true,
            }).catch(error => {
              console.error('[error] could not update typing status', error);
            });
          }
          typingState.current.broadcastTypingTimer = setInterval(() => {
            updateStatus();
          }, 1000);
          updateStatus();
        }
      }
      return;
    }

    event.preventDefault();
    if (locked) return;
    stopTypingUpdates();

    const message = inputRef.current.value.trim();
    if (!message || message.length > 255) {
      setError('Messages must be 1-255 characters.');
      return;
    }

    setError(null);
    setLocked(true);
    try {
      let activeConversationId = conversationId;
      if (activeConversationId === null) {
        const result = await startOneToOneConversation({userId: user.id});
        activeConversationId = result.conversation.id;
        store.dispatchConversations({
          action: 'MULTI_ADD',
          data: [{
            id: activeConversationId,
            hasUnreadMessages: false,
            participants: [
              {type: 'User', targetId: auth.userId, name: auth.username},
              {type: 'User', targetId: user.id, name: user.username},
            ],
            conversationType: 'OneToOneConversation',
            conversationTitle: {
              titleForViewer: null,
              isDefaultTitle: true,
            },
            conversationUniverse: null,
          }],
        });
        store.setSelectedConversation(store.selectedConversation.map(selected =>
          selected.user.id === user.id
            ? {...selected, conversationId: activeConversationId}
            : selected
        ));
      }

      const sentMessage = await sendMessage({
        conversationId: activeConversationId,
        message,
      });
      addCreatedMessage(sentMessage, activeConversationId);
      inputRef.current.value = '';
    } catch (sendError) {
      console.error('[error] could not send chat message', sendError);
      setError('Your message could not be sent. Please try again.');
    } finally {
      setLocked(false);
    }
  };

  return <>
    {error && <div className={styles.chatError} role='alert'>{error}</div>}
    <input
      autoFocus={true}
      ref={inputRef}
      type='text'
      className={styles.chatMessageBox}
      placeholder='Send a message'
      disabled={locked}
      onChange={() => setError(null)}
      onKeyDown={send}
    />
  </>;
}

export default ChatInput;