import { palette } from "@pww/design-tokens";
import {
  FORM_MAX_PHOTOS,
  FORM_VOICE_MAX_SECONDS,
  FORM_VOICE_MIN_SECONDS,
  type VoiceAnswer,
} from "@pww/shared";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import * as Crypto from "expo-crypto";
import { Directory, File, Paths } from "expo-file-system";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Camera, ImagePlus, Mic, Pause, Play, Square, Trash2, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Button, IconButton, Txt } from "@/ui";

/**
 * Respostas com voz e fotos (ADR 0013). Os ficheiros vivem na pasta de documentos da app
 * (a cache pode ser limpa pelo sistema), para quem sai e volta não perder nada.
 */
function mediaDir() {
  const dir = new Directory(Paths.document, "forms");
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

async function keep(sourceUri: string, fallbackExt: string) {
  if (Platform.OS === "web") return sourceUri;
  const match = /\.([a-z0-9]{2,5})$/i.exec(sourceUri.split("?")[0] ?? "");
  const target = new File(mediaDir(), `${Crypto.randomUUID()}.${match?.[1] ?? fallbackExt}`);
  await new File(sourceUri).copy(target);
  return target.uri;
}

export function deleteMedia(uri: string) {
  if (Platform.OS === "web") return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // já não existe
  }
}

/** Gravar uma resposta falada. A transcrição fica para depois; o áudio vale como resposta. */
export function VoiceRecorder({
  value,
  onChange,
}: {
  value: VoiceAnswer | undefined;
  onChange: (value: VoiceAnswer | null) => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder);
  const [error, setError] = useState<string | null>(null);
  const seconds = Math.round(state.durationMillis / 1000);
  const stopping = useRef(false);

  const stop = async () => {
    if (stopping.current) return;
    stopping.current = true;
    const duration = Math.round(state.durationMillis / 1000);
    await recorder.stop();
    stopping.current = false;
    if (!recorder.uri) return;
    if (duration < FORM_VOICE_MIN_SECONDS) {
      setError(t("voice_too_short"));
      deleteMedia(recorder.uri);
      return;
    }
    const uri = await keep(recorder.uri, "m4a");
    onChange({ voice: uri, seconds: Math.min(duration, FORM_VOICE_MAX_SECONDS) });
  };

  // Corta aos 3 minutos.
  useEffect(() => {
    if (state.isRecording && seconds >= FORM_VOICE_MAX_SECONDS) void stop();
  });

  if (Platform.OS === "web") {
    return (
      <Txt variant="caption" color={theme.muted}>
        {t("voice_web")}
      </Txt>
    );
  }

  const start = async () => {
    setError(null);
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setError(t("voice_permission"));
      return;
    }
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  if (value) {
    return (
      <View style={styles.voiceBox}>
        <VoicePlayer uri={value.voice} seconds={value.seconds} />
        <Txt variant="caption" color={theme.muted}>
          {t("voice_transcript_pending")}
        </Txt>
        <Button
          label={t("voice_delete")}
          icon={Trash2}
          variant="secondary"
          size="sm"
          onPress={() => {
            deleteMedia(value.voice);
            onChange(null);
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.voiceBox}>
      <Pressable
        onPress={() => void (state.isRecording ? stop() : start())}
        accessibilityRole="button"
        accessibilityLabel={state.isRecording ? t("voice_stop") : t("voice_record")}
        style={({ pressed }) => [
          styles.mic,
          {
            borderColor: state.isRecording ? theme.danger : theme.text,
            backgroundColor: state.isRecording ? theme.danger : "transparent",
          },
          pressed && styles.pressed,
        ]}
      >
        {state.isRecording ? (
          <Square size={18} color={palette.white} fill={palette.white} />
        ) : (
          <Mic size={20} color={theme.text} />
        )}
        <Txt variant="bodyStrong" color={state.isRecording ? palette.white : theme.text}>
          {state.isRecording ? t("voice_recording", { s: seconds }) : t("voice_record")}
        </Txt>
      </Pressable>
      {state.isRecording ? (
        <Txt variant="caption" color={theme.muted}>
          {t("voice_max")}
        </Txt>
      ) : null}
      {error ? (
        <Txt variant="smallStrong" color={theme.danger}>
          {error}
        </Txt>
      ) : null}
    </View>
  );
}

/** Ouvir uma resposta falada (quem cria, na revisão). */
export function VoicePlayer({ uri, seconds }: { uri: string; seconds: number }) {
  const theme = useTheme();
  const { t } = useI18n();
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);
  const total = status.duration || seconds;
  const progress = total > 0 ? Math.min(1, status.currentTime / total) : 0;

  return (
    <View style={[styles.player, { borderColor: theme.text }]}>
      <IconButton
        icon={status.playing ? Pause : Play}
        label={status.playing ? t("voice_pause") : t("voice_play")}
        onPress={() => {
          if (status.playing) player.pause();
          else {
            if (status.didJustFinish || progress >= 1) void player.seekTo(0);
            player.play();
          }
        }}
      />
      <View style={styles.flex}>
        <View style={[styles.track, { backgroundColor: theme.border }]}>
          <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        </View>
        <Txt variant="caption" color={theme.muted}>
          {t("voice_saved", { s: seconds })}
        </Txt>
      </View>
    </View>
  );
}

/** Responder com até 3 fotos (câmara ou galeria). */
export function PhotoAnswer({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  const [error, setError] = useState(false);

  const pick = async (source: "camera" | "library") => {
    setError(false);
    const from = Platform.OS === "web" ? "library" : source;
    try {
      const permission =
        from === "camera"
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError(true);
        return;
      }
      const options = { mediaTypes: ["images"] as ImagePicker.MediaType[], quality: 0.6 };
      const result =
        from === "camera"
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      const uri = !result.canceled ? result.assets[0]?.uri : undefined;
      if (uri) onChange([...value, await keep(uri, "jpg")].slice(0, FORM_MAX_PHOTOS));
    } catch {
      setError(true);
    }
  };

  return (
    <View style={styles.photos}>
      <PhotoStrip
        uris={value}
        onRemove={(uri) => {
          deleteMedia(uri);
          onChange(value.filter((item) => item !== uri));
        }}
      />
      <Txt variant="caption" color={theme.muted}>
        {t("photo_count", { n: value.length, max: FORM_MAX_PHOTOS })}
      </Txt>
      {value.length < FORM_MAX_PHOTOS ? (
        <View style={styles.photoButtons}>
          {Platform.OS !== "web" ? (
            <Button
              label={t("photo_camera")}
              icon={Camera}
              onPress={() => void pick("camera")}
              style={styles.flex}
            />
          ) : null}
          <Button
            label={t("photo_library")}
            icon={ImagePlus}
            variant="secondary"
            onPress={() => void pick("library")}
            style={styles.flex}
          />
        </View>
      ) : null}
      {error ? (
        <Txt variant="smallStrong" color={theme.danger}>
          {t("photo_error")}
        </Txt>
      ) : null}
    </View>
  );
}

export function PhotoStrip({
  uris,
  onRemove,
}: {
  uris: string[];
  onRemove?: (uri: string) => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  if (uris.length === 0) return null;
  return (
    <View style={styles.strip}>
      {uris.map((uri) => (
        <View key={uri} style={[styles.thumb, { borderColor: theme.text }]}>
          <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
          {onRemove ? (
            <Pressable
              onPress={() => onRemove(uri)}
              accessibilityRole="button"
              accessibilityLabel={t("photo_remove")}
              hitSlop={8}
              style={styles.remove}
            >
              <X size={14} color={palette.white} />
            </Pressable>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  voiceBox: { gap: Spacing.two, alignItems: "stretch" },
  mic: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    minHeight: 56,
    borderWidth: 1.5,
    borderRadius: 28,
    borderStyle: "dashed",
  },
  player: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingRight: Spacing.three,
  },
  track: { height: 4, borderRadius: 2, overflow: "hidden", marginBottom: 4 },
  fill: { height: 4, backgroundColor: palette.teal },
  photos: { gap: Spacing.two },
  photoButtons: { flexDirection: "row", gap: Spacing.two },
  strip: { flexDirection: "row", gap: Spacing.two },
  thumb: { width: 96, height: 96, borderRadius: 6, borderWidth: 1.5, overflow: "hidden" },
  remove: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
});
