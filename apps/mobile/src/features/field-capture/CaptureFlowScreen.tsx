import { palette } from "@pww/design-tokens";
import {
  ENTITY_CATEGORIES,
  type EntityCaptureGap,
  type EntityCategory,
  isCategoryOf,
  MAX_ENTITY_EVIDENCE,
  RESPONDENT_ROLES,
  type VerifiableEntityKind,
} from "@pww/shared";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Camera,
  Check,
  Crosshair,
  Fingerprint,
  ImagePlus,
  MapPin,
  ShieldCheck,
  Sprout,
  Store,
  X,
} from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInLeft,
  FadeInRight,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Fonts, Radius, ScreenGutter, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { type MessageKey, useI18n } from "@/i18n";
import { formatRelative } from "@/lib/format";
import { Button, Chip, Field, IconButton, Input, Txt } from "@/ui";
import { ThreadMark } from "@/ui/dossier";

import { storeEvidence } from "./evidence";
import { StepDetails } from "./StepDetails";
import {
  captureGaps,
  emptyCapture,
  type FieldCapture,
  type FieldCaptureInput,
  useFieldCaptures,
} from "./store";

const toInput = ({
  clientId: _id,
  createdAt: _c,
  updatedAt: _u,
  status: _s,
  ...rest
}: FieldCapture): FieldCaptureInput => rest;

const TOTAL = 6;
/** Linhas do mapa estilizado (percentagens). */
const GRID_LINES = [14, 28, 42, 56, 70, 84] as const;
type Step = 1 | 2 | 3 | 4 | 5 | 6;
const SPRING = { damping: 20, stiffness: 180 } as const;

const GAP_STEP: Record<EntityCaptureGap, Step> = {
  kind: 1,
  category: 1,
  name: 2,
  activity: 2,
  location: 3,
  evidence: 5,
  consent: 6,
};
const GAP_LABEL: Record<EntityCaptureGap, MessageKey> = {
  kind: "fc_gap_kind",
  category: "fc_gap_category",
  name: "fc_gap_name",
  activity: "fc_gap_activity",
  location: "fc_gap_location",
  evidence: "fc_gap_evidence",
  consent: "fc_gap_consent",
};

const haptic = (kind: "select" | "success" | "light") => {
  if (Platform.OS === "web") return;
  if (kind === "select") void Haptics.selectionAsync();
  else if (kind === "light") void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  else void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
};

/**
 * Quick Capture de terreno (ADR 0012), ao estilo de um pedido de viagem: uma pergunta por ecrã,
 * progresso no topo e a acção principal sempre no polegar. Tudo é guardado no dispositivo.
 */
export function CaptureFlowScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t, locale } = useI18n();
  const { get, save, queue, ready } = useFieldCaptures();
  const params = useLocalSearchParams<{ id?: string }>();
  const routeId = Array.isArray(params.id) ? params.id[0] : params.id;
  const scrollRef = useRef<ScrollViewInstance>(null);

  const [clientId, setClientId] = useState<string | undefined>(
    routeId && routeId !== "new" ? routeId : undefined,
  );
  const editing = Boolean(routeId && routeId !== "new");
  const [data, setData] = useState<FieldCaptureInput>(() => {
    const existing = editing && routeId ? get(routeId) : undefined;
    return existing ? toInput(existing) : emptyCapture();
  });
  // Ao abrir a app directamente num registo, o armazenamento pode ainda não estar lido:
  // só depois de o ler se carrega o registo, e até lá nada é gravado (não apaga o que existe).
  const hydrated = useRef(!editing || Boolean(routeId && get(routeId)));
  useEffect(() => {
    if (hydrated.current || !ready || !routeId) return;
    hydrated.current = true;
    const existing = get(routeId);
    if (existing) setData(toInput(existing));
  }, [ready, routeId, get]);
  const [step, setStep] = useState<Step>(() => (clientId ? 2 : 1));
  const [direction, setDirection] = useState<1 | -1>(1);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateFailed, setLocateFailed] = useState(false);
  const [addingPhoto, setAddingPhoto] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);
  const triedLocate = useRef(false);

  const update = useCallback((patch: Partial<FieldCaptureInput>) => {
    setData((prev) => ({ ...prev, ...patch }));
  }, []);

  const gaps = captureGaps(data);
  const nameOk = data.name.trim().length >= 2;

  /** Guarda sem perguntar: completo e com consentimento fica na fila; senão, por completar. */
  const persist = useCallback(() => {
    if (!hydrated.current || data.name.trim().length < 2) return clientId;
    if (captureGaps(data).length === 0) {
      const result = queue(data, clientId);
      if (result.ok) {
        setClientId(result.id);
        return result.id;
      }
    }
    const id = save(data, clientId);
    setClientId(id);
    return id;
  }, [data, clientId, queue, save]);

  const goTo = (next: Step) => {
    // O nome é o mínimo para guardar: não se avança do passo 2 sem ele.
    if (step === 2 && next > step && !nameOk) {
      setError(t("fc_name_required"));
      return;
    }
    setError(null);
    setDirection(next > step ? 1 : -1);
    setStep(next);
    persist();
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const close = () => {
    persist();
    if (router.canGoBack()) router.back();
    else router.replace("/submit");
  };

  const locate = useCallback(async () => {
    setLocating(true);
    setLocateFailed(false);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setLocateFailed(true);
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude, longitude } = position.coords;
      let label = "";
      try {
        const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (place) {
          label = [place.street ?? place.name, place.district, place.city ?? place.subregion]
            .filter(Boolean)
            .join(", ");
        }
      } catch {
        // sem rede não há nome de rua: as coordenadas chegam
      }
      setData((prev) => ({
        ...prev,
        location: {
          label: prev.location?.label || label || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          latitude,
          longitude,
        },
      }));
      haptic("light");
    } catch {
      setLocateFailed(true);
    } finally {
      setLocating(false);
    }
  }, []);

  // Como num pedido de viagem: ao chegar ao passo "Onde", a localização é procurada sozinha.
  useEffect(() => {
    if (step === 3 && !data.location?.latitude && !triedLocate.current) {
      triedLocate.current = true;
      void locate();
    }
  }, [step, data.location?.latitude, locate]);

  const addPhoto = async (source: "camera" | "library") => {
    if (data.evidence.length >= MAX_ENTITY_EVIDENCE) return;
    setPhotoFailed(false);
    const from = Platform.OS === "web" ? "library" : source;
    try {
      const permission =
        from === "camera"
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPhotoFailed(true);
        return;
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 0.6 };
      const result =
        from === "camera"
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      const uri = result.canceled ? undefined : result.assets[0]?.uri;
      if (!uri) return;
      setAddingPhoto(true);
      const stored = await storeEvidence(uri);
      setData((prev) => ({ ...prev, evidence: [...prev.evidence, stored] }));
      haptic("light");
    } catch {
      setPhotoFailed(true);
    } finally {
      setAddingPhoto(false);
    }
  };

  const register = () => {
    if (gaps.length > 0) {
      haptic("select");
      return;
    }
    const result = queue(data, clientId);
    if (!result.ok) {
      setError(t("fc_save_failed"));
      haptic("select");
      return;
    }
    setError(null);
    haptic("success");
    setDoneId(result.id);
  };

  const restart = () => {
    setClientId(undefined);
    setData(emptyCapture());
    setDirection(1);
    setStep(1);
    setDoneId(null);
    triedLocate.current = false;
  };

  if (doneId) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }]}>
        <View style={styles.done}>
          <Animated.View
            entering={ZoomIn.springify().damping(12)}
            style={[styles.doneIcon, { backgroundColor: theme.accent }]}
          >
            <Check size={44} color={theme.ink} strokeWidth={3} />
          </Animated.View>
          <Animated.View entering={FadeIn.delay(180)} style={styles.doneText}>
            <Txt variant="display" style={styles.center}>
              {t("fc_done_title")}
            </Txt>
            <Txt variant="body" color={theme.textSecondary} style={styles.center}>
              {t("fc_done_body")}
            </Txt>
          </Animated.View>
        </View>
        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.three }]}>
          <BigButton label={t("fc_done_another")} onPress={restart} />
          <Button label={t("fc_done_home")} variant="ghost" full onPress={close} />
        </View>
      </SafeAreaView>
    );
  }

  const entering = (direction === 1 ? FadeInRight : FadeInLeft).springify().damping(20);

  return (
    <SafeAreaView edges={["top"]} style={[styles.flex, { backgroundColor: theme.background }]}>
      <View style={styles.topBar}>
        <IconButton icon={X} label={t("fc_close")} onPress={close} />
        <Txt
          variant="mono"
          style={styles.counter}
          accessibilityLabel={t("fc_step", { n: step, total: TOTAL })}
        >
          {String(step).padStart(2, "0")}
          <Txt variant="mono" color={theme.muted} style={styles.counter}>
            {" / "}
            {String(TOTAL).padStart(2, "0")}
          </Txt>
        </Txt>
        <Pressable onPress={close} hitSlop={10} accessibilityRole="button" disabled={!nameOk}>
          <Txt variant="smallStrong" color={nameOk ? theme.text : theme.border}>
            {t("fc_save_exit")}
          </Txt>
        </Pressable>
      </View>
      <Progress step={step} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View key={step} entering={entering} exiting={FadeOut.duration(90)}>
            {step === 1 ? (
              <StepKind
                value={data.kind}
                category={data.category}
                onSelect={(kind) => {
                  haptic("select");
                  // mudar de tipo limpa a categoria que já não pertence a esse tipo
                  update({
                    kind,
                    category:
                      data.category && isCategoryOf(kind, data.category) ? data.category : null,
                  });
                  setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
                }}
                onCategory={(category) => {
                  haptic("select");
                  update({ category });
                  setTimeout(() => {
                    setDirection(1);
                    setStep(2);
                  }, 220);
                }}
              />
            ) : null}

            {step === 2 ? (
              <View style={styles.stepBody}>
                <StepTitle title={t("fc_s2_title")} body={t("fc_s2_body")} />
                <Field label={t("fc_name")} error={error ?? undefined}>
                  <Input
                    value={data.name}
                    onChangeText={(name) => {
                      update({ name });
                      if (error) setError(null);
                    }}
                    placeholder={t(
                      data.kind === "business" ? "fc_name_ph_business" : "fc_name_ph_producer",
                    )}
                    autoCapitalize="words"
                    autoFocus={!data.name}
                    maxLength={160}
                    style={styles.bigInput}
                    accessibilityLabel={t("fc_name")}
                  />
                </Field>
                <Field label={t("fc_activity")}>
                  <Input
                    value={data.activity}
                    onChangeText={(activity) => update({ activity })}
                    placeholder={t("fc_activity_ph")}
                    maxLength={500}
                    accessibilityLabel={t("fc_activity")}
                  />
                  <View style={styles.chips}>
                    {t(
                      data.category
                        ? (`sug_${data.category}` as MessageKey)
                        : data.kind === "business"
                          ? "fc_sug_business"
                          : "fc_sug_producer",
                    )
                      .split("|")
                      .map((item) => {
                        const parts = data.activity
                          .split(",")
                          .map((part) => part.trim())
                          .filter(Boolean);
                        const active = parts.includes(item);
                        return (
                          <Chip
                            key={item}
                            label={item}
                            active={active}
                            onPress={() => {
                              haptic("select");
                              update({
                                activity: (active
                                  ? parts.filter((part) => part !== item)
                                  : [...parts, item]
                                ).join(", "),
                              });
                            }}
                          />
                        );
                      })}
                  </View>
                </Field>
                <Field label={t("fc_phone")} optional>
                  <Input
                    value={data.holderPhone}
                    onChangeText={(holderPhone) => update({ holderPhone })}
                    placeholder={t("fc_phone_ph")}
                    keyboardType="phone-pad"
                    maxLength={30}
                    accessibilityLabel={t("fc_phone")}
                  />
                </Field>
                <Field label={t("fc_respondent")} hint={t("fc_respondent_note")}>
                  <View style={styles.chips}>
                    {RESPONDENT_ROLES.map((role) => (
                      <Chip
                        key={role}
                        label={t(`resp_${role}`)}
                        active={data.respondent === role}
                        onPress={() => {
                          haptic("select");
                          update({ respondent: role });
                        }}
                      />
                    ))}
                  </View>
                </Field>
              </View>
            ) : null}

            {step === 3 ? (
              <View style={styles.stepBody}>
                <StepTitle title={t("fc_s3_title")} body={t("fc_s3_body")} />
                <LocationCard
                  locating={locating}
                  failed={locateFailed}
                  coords={
                    data.location?.latitude !== undefined && data.location?.longitude !== undefined
                      ? { latitude: data.location.latitude, longitude: data.location.longitude }
                      : null
                  }
                  onLocate={locate}
                />
                <Field label={t("fc_place")}>
                  <Input
                    value={data.location?.label ?? ""}
                    onChangeText={(label) =>
                      update({
                        location: label
                          ? { ...(data.location ?? {}), label }
                          : data.location?.latitude !== undefined
                            ? { ...data.location, label: "" }
                            : null,
                      })
                    }
                    placeholder={t("fc_place_ph")}
                    maxLength={200}
                    accessibilityLabel={t("fc_place")}
                  />
                </Field>
              </View>
            ) : null}

            {step === 4 ? (
              <StepDetails
                kind={data.kind}
                details={data.details}
                witnesses={data.witnesses}
                onDetails={(patch) => update({ details: { ...data.details, ...patch } })}
                onWitnesses={(witnesses) => update({ witnesses })}
              />
            ) : null}

            {step === 5 ? (
              <View style={styles.stepBody}>
                <StepTitle title={t("fc_s4_title")} body={t("fc_s4_body")} />
                <View style={styles.photoActions}>
                  {Platform.OS !== "web" ? (
                    <PhotoAction
                      icon={Camera}
                      label={t("fc_camera")}
                      primary
                      disabled={addingPhoto || data.evidence.length >= MAX_ENTITY_EVIDENCE}
                      onPress={() => addPhoto("camera")}
                    />
                  ) : null}
                  <PhotoAction
                    icon={ImagePlus}
                    label={t("fc_gallery")}
                    primary={Platform.OS === "web"}
                    disabled={addingPhoto || data.evidence.length >= MAX_ENTITY_EVIDENCE}
                    onPress={() => addPhoto("library")}
                  />
                </View>
                <Txt variant="caption" color={photoFailed ? theme.danger : theme.muted}>
                  {photoFailed
                    ? t("fc_photo_failed")
                    : t("fc_photos_count", { n: data.evidence.length, max: MAX_ENTITY_EVIDENCE })}
                </Txt>
                <View style={styles.photoGrid}>
                  {data.evidence.map((item, index) => (
                    <Animated.View
                      key={item.clientId}
                      entering={ZoomIn.springify().damping(16)}
                      style={[styles.photoTile, index % 3 === 0 && styles.photoTileTall]}
                    >
                      <Image source={{ uri: item.uri }} style={styles.fill} contentFit="cover" />
                      <View style={styles.photoRemove}>
                        <IconButton
                          icon={X}
                          label={t("fc_photo_remove")}
                          variant="ink"
                          size={28}
                          onPress={() =>
                            update({
                              evidence: data.evidence.filter((e) => e.clientId !== item.clientId),
                            })
                          }
                        />
                      </View>
                      <View style={styles.hash}>
                        <Fingerprint size={11} color="#FFFFFF" />
                        <Txt variant="mono" color="#FFFFFF" style={styles.hashText}>
                          {item.sha256.slice(0, 6)}…{item.sha256.slice(-4)}
                        </Txt>
                      </View>
                    </Animated.View>
                  ))}
                  {addingPhoto ? (
                    <View
                      style={[
                        styles.photoTile,
                        styles.photoLoading,
                        { backgroundColor: theme.surface },
                      ]}
                    >
                      <ActivityIndicator color={theme.text} />
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}

            {step === 6 ? (
              <View style={styles.stepBody}>
                <StepTitle title={t("fc_s5_title")} body={t("fc_s5_body")} />
                <View style={[styles.quote, { backgroundColor: theme.surface }]}>
                  <View style={[styles.quoteBar, { backgroundColor: theme.accent }]} />
                  <Txt variant="body" style={styles.flex}>
                    {t("fc_consent_text")}
                  </Txt>
                </View>
                <ConsentToggle
                  value={Boolean(data.consentAt)}
                  label={t("fc_consent_toggle")}
                  caption={
                    data.consentAt
                      ? t("fc_consent_given", { time: formatRelative(data.consentAt, locale) })
                      : t("fc_rule_free")
                  }
                  onChange={(on) => {
                    haptic(on ? "light" : "select");
                    update({ consentAt: on ? new Date().toISOString() : null });
                  }}
                />
                {error && step === TOTAL ? (
                  <Txt variant="smallStrong" color={theme.danger}>
                    {error}
                  </Txt>
                ) : null}
                {gaps.length > 0 ? (
                  <View style={[styles.gaps, { borderColor: theme.border }]}>
                    <Txt variant="smallStrong">{t("fc_missing")}</Txt>
                    {gaps.map((gap) => (
                      <Pressable
                        key={gap}
                        onPress={() => goTo(GAP_STEP[gap])}
                        accessibilityRole="button"
                        style={({ pressed }) => [styles.gapRow, pressed && styles.pressed]}
                      >
                        <View style={[styles.gapDot, { borderColor: theme.muted }]} />
                        <Txt variant="small" style={styles.flex}>
                          {t(GAP_LABEL[gap])}
                        </Txt>
                        <Txt variant="smallStrong" color={theme.accentInk}>
                          {t("fc_step", { n: GAP_STEP[gap], total: TOTAL })}
                        </Txt>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
                <Field label={t("fc_notes")} optional>
                  <Input
                    value={data.notes}
                    onChangeText={(notes) => update({ notes })}
                    placeholder={t("fc_notes_ph")}
                    multiline
                    maxLength={2000}
                    style={styles.notes}
                    accessibilityLabel={t("fc_notes")}
                  />
                </Field>
              </View>
            ) : null}
          </Animated.View>
        </ScrollView>

        {step > 1 ? (
          <View
            style={[
              styles.footer,
              styles.footerRow,
              { paddingBottom: insets.bottom + Spacing.three, borderTopColor: theme.border },
            ]}
          >
            <IconButton
              icon={ArrowLeft}
              label={t("action_back")}
              size={56}
              onPress={() => goTo((step - 1) as Step)}
            />
            {step < TOTAL ? (
              <BigButton label={t("fc_next")} onPress={() => goTo((step + 1) as Step)} />
            ) : (
              <BigButton
                label={t("fc_register")}
                icon={ShieldCheck}
                teal
                disabled={gaps.length > 0}
                onPress={register}
              />
            )}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function StepTitle({ title, body }: { title: string; body: string }) {
  const theme = useTheme();
  return (
    <View style={styles.stepTitle}>
      <Txt variant="display">{title}</Txt>
      <Txt variant="body" color={theme.textSecondary}>
        {body}
      </Txt>
    </View>
  );
}

function StepKind({
  value,
  category,
  onSelect,
  onCategory,
}: {
  value: VerifiableEntityKind | null;
  category: EntityCategory | null;
  onSelect: (kind: VerifiableEntityKind) => void;
  onCategory: (category: EntityCategory) => void;
}) {
  const { t } = useI18n();
  const options = [
    { kind: "producer", icon: Sprout, title: t("fc_kind_producer"), body: t("fc_kind_producer_d") },
    { kind: "business", icon: Store, title: t("fc_kind_business"), body: t("fc_kind_business_d") },
  ] as const;
  return (
    <View style={styles.stepBody}>
      <StepTitle title={t("fc_s1_title")} body={t("fc_s1_body")} />
      {options.map((option, index) => (
        <Animated.View key={option.kind} entering={FadeInRight.delay(80 * index).springify()}>
          <KindCard
            icon={option.icon}
            letter={index === 0 ? "A" : "B"}
            title={option.title}
            body={option.body}
            active={value === option.kind}
            onPress={() => onSelect(option.kind)}
          />
        </Animated.View>
      ))}
      {value ? (
        <Animated.View key={value} entering={FadeIn.duration(180)} style={styles.categories}>
          <StepTitle title={t("fc_category_title")} body={t("fc_category_body")} />
          {ENTITY_CATEGORIES[value].map((item, index) => (
            <CategoryRow
              key={item}
              index={index}
              title={t(`cat_${item}`)}
              body={t(`cat_${item}_d`)}
              active={category === item}
              onPress={() => onCategory(item)}
            />
          ))}
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Categoria como linha de índice: número em mono, nome, descrição; fio teal quando escolhida. */
function CategoryRow({
  index,
  title,
  body,
  active,
  onPress,
}: {
  index: number;
  title: string;
  body: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: active }}
      accessibilityLabel={title}
      accessibilityHint={body}
      style={({ pressed }) => [
        styles.categoryRow,
        { borderBottomColor: theme.border },
        active && { backgroundColor: theme.surface },
        pressed && styles.pressed,
      ]}
    >
      <Txt variant="mono" color={active ? palette.teal : theme.muted} style={styles.categoryIndex}>
        {String(index + 1).padStart(2, "0")}
      </Txt>
      <View style={styles.flex}>
        <Txt variant="bodyStrong">{title}</Txt>
        <Txt variant="small" color={theme.textSecondary}>
          {body}
        </Txt>
      </View>
      {active ? <ThreadMark width={30} /> : null}
    </Pressable>
  );
}

/** Opção de tipo como ficha tipográfica: letra de opção, nome grande, fio teal quando escolhida. */
function KindCard({
  icon: Icon,
  letter,
  title,
  body,
  active,
  onPress,
}: {
  icon: typeof Sprout;
  letter: string;
  title: string;
  body: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const fg = active ? palette.white : theme.text;
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.98, SPRING);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, SPRING);
      }}
      accessibilityRole="radio"
      accessibilityState={{ selected: active }}
      accessibilityLabel={title}
      accessibilityHint={body}
    >
      <Animated.View
        style={[
          styles.kindCard,
          {
            backgroundColor: active ? palette.obsidian : theme.card,
            borderColor: active ? palette.obsidian : theme.text,
          },
          style,
        ]}
      >
        <View style={styles.kindTop}>
          <View style={[styles.kindLetter, { borderColor: active ? palette.teal : theme.text }]}>
            <Txt
              variant="mono"
              color={active ? palette.teal : theme.text}
              style={styles.kindLetterText}
            >
              {letter}
            </Txt>
          </View>
          <Icon size={22} color={active ? palette.teal : theme.muted} strokeWidth={1.8} />
        </View>
        <Txt style={[styles.kindTitle, { color: fg }]}>{title}</Txt>
        <Txt variant="small" color={active ? "rgba(255,255,255,0.65)" : theme.textSecondary}>
          {body}
        </Txt>
        {active ? (
          <Animated.View entering={FadeIn.duration(160)} style={styles.kindThread}>
            <ThreadMark width={46} />
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

/** Cartão de localização: radar a pulsar enquanto procura GPS; pino fixo quando encontra. */
function LocationCard({
  locating,
  failed,
  coords,
  onLocate,
}: {
  locating: boolean;
  failed: boolean;
  coords: { latitude: number; longitude: number } | null;
  onLocate: () => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = locating
      ? withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }), -1, false)
      : withTiming(0, { duration: 200 });
  }, [locating, pulse]);

  const ring = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - pulse.value),
    transform: [{ scale: 0.4 + pulse.value * 1.8 }],
  }));

  const status = locating
    ? t("fc_locating")
    : coords
      ? t("fc_located")
      : failed
        ? t("fc_locate_failed")
        : t("fc_locate");

  return (
    <View style={[styles.map, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {GRID_LINES.map((pos) => (
        <View
          key={`h${pos}`}
          style={[styles.gridH, { top: `${pos}%`, backgroundColor: theme.border }]}
        />
      ))}
      {GRID_LINES.map((pos) => (
        <View
          key={`v${pos}`}
          style={[styles.gridV, { left: `${pos}%`, backgroundColor: theme.border }]}
        />
      ))}
      <View style={styles.mapCenter}>
        <Animated.View style={[styles.ring, { backgroundColor: theme.accent }, ring]} />
        <View style={[styles.pin, { backgroundColor: coords ? theme.text : theme.muted }]}>
          <MapPin size={20} color={theme.background} strokeWidth={2.4} />
        </View>
      </View>
      <View style={[styles.mapBar, { backgroundColor: theme.card }]}>
        <View style={styles.flex}>
          <Txt variant="smallStrong">{status}</Txt>
          {coords ? (
            <Txt variant="mono" color={theme.muted} style={styles.coords}>
              {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
            </Txt>
          ) : null}
        </View>
        <IconButton icon={Crosshair} label={t("fc_locate")} variant="ink" onPress={onLocate} />
      </View>
    </View>
  );
}

function PhotoAction({
  icon: Icon,
  label,
  primary,
  disabled,
  onPress,
}: {
  icon: typeof Camera;
  label: string;
  primary?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.photoAction,
        {
          backgroundColor: primary ? theme.text : theme.surface,
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <Icon size={26} color={primary ? theme.accent : theme.text} strokeWidth={2} />
      <Txt variant="smallStrong" color={primary ? theme.background : theme.text}>
        {label}
      </Txt>
    </Pressable>
  );
}

function ConsentToggle({
  value,
  label,
  caption,
  onChange,
}: {
  value: boolean;
  label: string;
  caption: string;
  onChange: (value: boolean) => void;
}) {
  const theme = useTheme();
  const knob = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    knob.value = withSpring(value ? 1 : 0, SPRING);
  }, [value, knob]);
  const knobStyle = useAnimatedStyle(() => ({ transform: [{ translateX: knob.value * 22 }] }));

  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      style={[
        styles.consent,
        {
          backgroundColor: value ? theme.accentSoft : theme.card,
          borderColor: value ? theme.accent : theme.border,
        },
      ]}
    >
      <View style={styles.flex}>
        <Txt variant="bodyStrong">{label}</Txt>
        <Txt variant="caption" color={value ? theme.accentInk : theme.muted}>
          {caption}
        </Txt>
      </View>
      <View style={[styles.switch, { backgroundColor: value ? theme.accent : theme.border }]}>
        <Animated.View style={[styles.knob, knobStyle]} />
      </View>
    </Pressable>
  );
}

function BigButton({
  label,
  onPress,
  icon: Icon,
  teal,
  disabled,
}: {
  label: string;
  onPress: () => void;
  icon?: typeof Check;
  teal?: boolean;
  disabled?: boolean;
}) {
  const theme = useTheme();
  const bg = teal ? theme.accent : theme.text;
  const fg = teal ? theme.ink : theme.background;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.bigButton,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
      ]}
    >
      {Icon ? <Icon size={20} color={fg} strokeWidth={2.4} /> : null}
      <Txt variant="button" color={fg} style={styles.bigButtonLabel}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Progresso em segmentos: feitos a preto, o actual em teal, os restantes em linha fina. */
function Progress({ step }: { step: number }) {
  const theme = useTheme();
  return (
    <View
      style={styles.progress}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: TOTAL, now: step }}
    >
      {Array.from({ length: TOTAL }, (_, i) => i + 1).map((n) => (
        <View
          key={`seg-${n}`}
          style={[
            styles.segment,
            {
              backgroundColor: n < step ? theme.text : n === step ? palette.teal : theme.border,
              height: n === step ? 4 : 2,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fill: { width: "100%", height: "100%" },
  center: { textAlign: "center" },
  pressed: { opacity: 0.6 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: ScreenGutter,
    paddingVertical: Spacing.two,
  },
  progress: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginHorizontal: ScreenGutter,
    height: 6,
  },
  segment: { flex: 1, borderRadius: 2 },
  counter: { fontSize: 13, letterSpacing: 1 },
  body: { padding: ScreenGutter, paddingBottom: Spacing.six },
  stepBody: { gap: Spacing.four },
  stepTitle: { gap: Spacing.two, marginTop: Spacing.two },
  bigInput: { fontSize: 20, minHeight: 56, fontFamily: Fonts.headingSemi },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  categories: { gap: Spacing.two, marginTop: Spacing.four },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 64,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  categoryIndex: { fontSize: 12, width: 20 },
  kindCard: {
    padding: Spacing.four,
    borderRadius: 8,
    borderWidth: 1.5,
    minHeight: 168,
    gap: Spacing.one,
    overflow: "hidden",
  },
  kindTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.three,
  },
  kindLetter: {
    width: 26,
    height: 26,
    borderRadius: 4,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  kindLetterText: { fontSize: 12 },
  kindTitle: { fontFamily: Fonts.heading, fontSize: 34, lineHeight: 38, letterSpacing: -1 },
  kindThread: { position: "absolute", right: Spacing.four, bottom: Spacing.three },
  map: { height: 230, borderRadius: Radius.xl, borderWidth: 1, overflow: "hidden" },
  gridH: { position: "absolute", left: 0, right: 0, height: StyleSheet.hairlineWidth },
  gridV: { position: "absolute", top: 0, bottom: 0, width: StyleSheet.hairlineWidth },
  mapCenter: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 64,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: { position: "absolute", width: 120, height: 120, borderRadius: 60 },
  pin: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  mapBar: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 10,
    borderRadius: Radius.lg,
    padding: Spacing.two,
    paddingLeft: Spacing.three,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  coords: { fontSize: 11 },
  photoActions: { flexDirection: "row", gap: Spacing.two },
  photoAction: {
    flex: 1,
    height: 104,
    borderRadius: Radius.xl,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
  },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  photoTile: {
    width: "31.5%",
    aspectRatio: 1,
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  photoTileTall: { width: "65%", aspectRatio: 1.4 },
  photoLoading: { alignItems: "center", justifyContent: "center" },
  photoRemove: { position: "absolute", top: 6, right: 6 },
  hash: {
    position: "absolute",
    left: 6,
    bottom: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  hashText: { fontSize: 9 },
  quote: {
    flexDirection: "row",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.lg,
  },
  quoteBar: { width: 3, borderRadius: 2 },
  consent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
  },
  switch: { width: 52, height: 30, borderRadius: 15, padding: 4 },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#FFFFFF" },
  gaps: { gap: Spacing.two, padding: Spacing.three, borderRadius: Radius.lg, borderWidth: 1 },
  gapRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two, paddingVertical: 4 },
  gapDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5 },
  notes: { minHeight: 90 },
  footer: { paddingHorizontal: ScreenGutter, paddingTop: Spacing.three, gap: Spacing.two },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  bigButton: {
    flex: 1,
    height: 56,
    borderRadius: Radius.pill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
  },
  bigButtonLabel: { fontSize: 16 },
  done: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.four,
    padding: ScreenGutter,
  },
  doneIcon: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  doneText: { gap: Spacing.two },
});
