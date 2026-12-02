import React from "react";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Notice, Txt } from "../../components/primitives";
import { AppIcon } from "../../components/shared";
import { CHAT_MAX_LENGTH } from "../../constants";
import { demoOnly } from "../../services/ecoRideApi";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import type { ChatMessage } from "../../types";
import { validateChatMessage } from "../../validation";

/**
 * One chat bubble. Memoized: a message never changes once it is added, so adding a message does not re-render
 * the ones already shown. The message objects keep their identity because the messages state only ever appends.
 * The language reaches the bubble's text through the context, so a language switch still updates it.
 */
const ChatBubble = React.memo(function ChatBubble({ message, rtl }: { message: ChatMessage; rtl: boolean }) {
  return (
    <View style={[styles.chatBubble, message.mine ? styles.chatBubbleMine : styles.chatBubbleOther, rtl && { alignSelf: message.mine ? "flex-start" : "flex-end" }]}>
      {!message.mine ? <Txt size={11} weight="700" color={palette.teal}>{message.by}</Txt> : null}
      <Txt size={14}>{message.text}</Txt>
    </View>
  );
});

/**
 * The list of messages. Memoized on the messages array and the layout direction, which only change when a
 * message is added or the language is switched. Typing in the composer re-renders ChatScreen on every keystroke;
 * this lets React skip the whole list instead of walking every bubble each time (the walk grows with the chat).
 */
const ChatMessages = React.memo(function ChatMessages({ messages, rtl }: { messages: ChatMessage[]; rtl: boolean }) {
  return (
    <ScrollView contentContainerStyle={styles.chatHistory} showsVerticalScrollIndicator={false}>
      {messages.map((message, index) => (
        <ChatBubble key={`${index}-${message.by}`} message={message} rtl={rtl} />
      ))}
    </ScrollView>
  );
});

export function ChatScreen() {
  const { tr, rtl } = useLocale();
  const { showNotice } = useNavigation();
  const {
    chatMessages, chatDraft, setChatDraft, messageCount, setChatMessages, setMessageCount,
  } = useAppState();

  const sendChat = () => {
    const check = validateChatMessage(chatDraft);
    if (!check.ok) {
      // A blank message is ignored silently; only an over-long one shows a notice.
      if (check.reason === "tooLong") {
        showNotice(tr("Messages are limited to 1,000 characters.", "الرسالة لا تتجاوز 1000 حرف."));
      }
      return;
    }
    const message = check.text;
    setChatMessages((current) => [...current, { by: "You", text: message, mine: true }]);
    setChatDraft("");
    setMessageCount((count) => count + 1);
    showNotice(demoOnly("Message added to this local preview"));
  };

  return (
    <View style={styles.chatScreen}>
      <View>
        <Txt size={16} weight="800" color={palette.teal}>{tr("Accepted ride · sample conversation", "رحلة مقبولة · محادثة تجريبية")}</Txt>
        <Txt size={12} color={palette.muted}>{tr("Only confirmed ride participants can message.", "يمكن للمشاركين في الرحلة المؤكدة فقط المراسلة.")}</Txt>
      </View>
      <Notice>{tr("Messages stay on this device; chat API is not connected. Maximum length: 1,000 characters.", "تبقى الرسائل على هذا الجهاز؛ المحادثة غير متصلة. الحد الأقصى: 1000 حرف.")}</Notice>
      <ChatMessages messages={chatMessages} rtl={rtl} />
      <View style={[styles.chatComposer, rtl && { flexDirection: "row-reverse" }]}>
        <TextInput
          value={chatDraft}
          onChangeText={(value) => setChatDraft(value.slice(0, CHAT_MAX_LENGTH))}
          placeholder={tr("Write a message…", "اكتب رسالة…")}
          placeholderTextColor={palette.placeholder}
          multiline
          maxLength={CHAT_MAX_LENGTH}
          accessibilityLabel={tr("Message", "الرسالة")}
          style={[styles.chatInput, rtl && { textAlign: "right", writingDirection: "auto" }]}
        />
        <Pressable accessibilityRole="button" accessibilityLabel={tr("Send message preview", "معاينة إرسال الرسالة")} onPress={sendChat} style={styles.sendButton}>
          <AppIcon name="send" color={palette.white} size={18} />
        </Pressable>
      </View>
      <Txt size={11} color={palette.muted} style={{ textAlign: rtl ? "left" : "right" }}>{chatDraft.length}/1000 · {messageCount} {tr("local messages", "رسائل محلية")}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  chatScreen: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
  },
  chatHistory: {
    flexGrow: 1,
    justifyContent: "flex-end",
    gap: 10,
    paddingVertical: 10,
  },
  chatBubble: {
    maxWidth: "84%",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
    gap: 4,
  },
  chatBubbleMine: {
    alignSelf: "flex-end",
    backgroundColor: palette.bubbleOwn,
    borderBottomRightRadius: 5,
  },
  chatBubbleOther: {
    alignSelf: "flex-start",
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.line,
    borderBottomLeftRadius: 5,
  },
  chatComposer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 9,
  },
  chatInput: {
    flex: 1,
    minHeight: 48,
    maxHeight: 110,
    borderRadius: 23,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: 15,
    paddingTop: 12,
    fontSize: 14,
    color: palette.text,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.green,
    alignItems: "center",
    justifyContent: "center",
  },
});
