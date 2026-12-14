import { DISCOVERY_CATEGORIES, type DiscoveryCategory } from "@pww/shared";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  CalendarClock,
  Camera,
  CheckCircle2,
  Crosshair,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, type ScrollViewInstance, StyleSheet, View } from "react-native";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatRelative } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import {
  Badge,
  Button,
  Card,
  Chip,
  Field,
  IconButton,
  Input,
  Kicker,
  Screen,
  SectionHeader,
  StatusBadge,
  Txt,
} from "@/ui";

import { type Draft, type DraftStatus, useDrafts } from "./drafts";

type SourceRow = { id: string; value: string };

let sourceSeq = 0;
const newSource = (value = ""): SourceRow => ({ id: `src-${sourceSeq++}`, value });
const toSources = (values: string[]): SourceRow[] =>
  values.length > 0 ? values.map((value) => newSource(value)) : [newSource()];

export function CaptureScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { drafts, addDraft, updateDraft, removeDraft } = useDrafts();
  const params = useLocalSearchParams<{ draft?: string }>();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const loadedDraft = useRef<string | null>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DiscoveryCategory | null>(null);
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [sources, setSources] = useState<SourceRow[]>(() => [newSource()]);
  const [method, setMethod] = useState("");
  const [observedAt, setObservedAt] = useState(() => new Date().toISOString());
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const draftParam = Array.isArray(params.draft) ? params.draft[0] : params.draft;

  useEffect(() => {
    if (!draftParam || loadedDraft.current === draftParam) return;
    const draft = drafts.find((item) => item.clientId === draftParam);
    if (!draft) return;
    loadedDraft.current = draftParam;
    setEditingId(draft.clientId);
    setTitle(draft.title);
    setCategory(draft.category);
    setSummary(draft.summary);
    setDescription(draft.description);
    setLocationLabel(draft.location?.label ?? "");
    setCoords(
      draft.location?.latitude !== undefined && draft.location?.longitude !== undefined
        ? { latitude: draft.location.latitude, longitude: draft.location.longitude }
        : null,
    );
    setPhotoUri(draft.photoUri);
    setSources(toSources(draft.sources));
    setMethod(draft.collectionMethod);
    setObservedAt(draft.observedAt);
    setStep(1);
    setSuccessId(null);
  }, [draftParam, drafts]);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2600);
    return () => clearTimeout(timer);
  }, [saved]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory(null);
    setSummary("");
    setDescription("");
    setLocationLabel("");
    setCoords(null);
    setPhotoUri(null);
    setSources([newSource()]);
    setMethod("");
    setObservedAt(new Date().toISOString());
    setError(null);
    setStep(1);
    setSuccessId(null);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const loadDraft = (draft: Draft) => {
    loadedDraft.current = draft.clientId;
    setEditingId(draft.clientId);
    setTitle(draft.title);
    setCategory(draft.category);
    setSummary(draft.summary);
    setDescription(draft.description);
    setLocationLabel(draft.location?.label ?? "");
    setCoords(
      draft.location?.latitude !== undefined && draft.location?.longitude !== undefined
        ? { latitude: draft.location.latitude, longitude: draft.location.longitude }
        : null,
    );
    setPhotoUri(draft.photoUri);
    setSources(toSources(draft.sources));
    setMethod(draft.collectionMethod);
    setObservedAt(draft.observedAt);
    setStep(1);
    setSuccessId(null);
    setError(null);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const locate = async () => {
    setLocating(true);
    setLocationError(false);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setLocationError(true);
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = position.coords;
      setCoords({ latitude, longitude });
      let label = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      try {
        const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (place) {
          const parts = [place.name, place.city ?? place.subregion].filter(Boolean);
          if (parts.length > 0) label = parts.join(", ");
        }
      } catch {
        // geocodificação é um extra: as coordenadas chegam
      }
      setLocationLabel(label);
    } catch {
      setLocationError(true);
    } finally {
      setLocating(false);
    }
  };

  const pickPhoto = async (source: "camera" | "library") => {
    setPhotoError(false);
    const from: "camera" | "library" = Platform.OS === "web" ? "library" : source;
    try {
      if (from === "camera") {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setPhotoError(true);
          return;
        }
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setPhotoError(true);
          return;
        }
      }
      const result =
        from === "camera"
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ["images"],
              quality: 0.7,
              allowsEditing: true,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ["images"],
              quality: 0.7,
              allowsEditing: true,
            });
      if (!result.canceled) {
        const uri = result.assets[0]?.uri;
        if (uri) setPhotoUri(uri);
      }
    } catch {
      setPhotoError(true);
    }
  };

  const persist = (status: DraftStatus) => {
    const cleanTitle = title.trim();
    if (cleanTitle.length < 3) {
      setError(t("error_title"));
      setStep(1);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    if (status === "registered" && (!category || summary.trim().length === 0)) {
      setError(t("error_register"));
      setStep(1);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    const payload = {
      title: cleanTitle,
      category,
      summary: summary.trim(),
      description: description.trim(),
      location: locationLabel.trim() ? { label: locationLabel.trim(), ...(coords ?? {}) } : null,
      photoUri,
      sources: sources.map((item) => item.value.trim()).filter(Boolean),
      collectionMethod: method.trim(),
      observedAt,
      status,
    };

    setError(null);

    if (editingId) {
      updateDraft(editingId, payload);
      if (status === "registered") {
        setSuccessId(editingId);
      } else {
        setSaved(true);
      }
      return;
    }

    const id = addDraft(payload);
    setEditingId(id);
    if (status === "registered") {
      setSuccessId(id);
    } else {
      setSaved(true);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

  const goEnrich = () => {
    if (title.trim().length < 3) {
      setError(t("error_title"));
      return;
    }
    setError(null);
    setStep(2);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  if (successId) {
    return (
      <Screen>
        <View style={styles.success}>
          <View style={[styles.successIcon, { backgroundColor: theme.accentSoft }]}>
            <CheckCircle2 size={38} color={theme.accentInk} />
          </View>
          <Txt variant="title" style={styles.centerText}>
            {t("success_title")}
          </Txt>
          <Txt variant="body" color={theme.textSecondary} style={styles.centerText}>
            {t("success_body")}
          </Txt>
          <View style={styles.successActions}>
            <Button
              label={t("success_view")}
              full
              onPress={() => router.push({ pathname: "/d/[id]", params: { id: successId } })}
            />
            <Button label={t("success_another")} variant="secondary" full onPress={resetForm} />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scrollRef={scrollRef}>
      <View style={styles.heading}>
        <Kicker>{t("submit_kicker")}</Kicker>
        <Txt variant="title">{t("submit_title")}</Txt>
        <Txt variant="body" color={theme.textSecondary}>
          {t("submit_subtitle")}
        </Txt>
        {editingId ? <Badge label={t("editing_draft")} tone="teal" dot /> : null}
      </View>

      <View style={styles.steps}>
        <StepPill active={step === 1} index={1} label={t("step_capture")} />
        <View
          style={[styles.stepLine, { backgroundColor: step === 2 ? theme.accent : theme.border }]}
        />
        <StepPill active={step === 2} index={2} label={t("step_enrich")} />
      </View>

      {saved ? (
        <View style={[styles.savedBanner, { backgroundColor: theme.accentSoft }]}>
          <CheckCircle2 size={16} color={theme.accentInk} />
          <Txt variant="smallStrong" color={theme.accentInk} style={styles.flex}>
            {t("msg_draft_saved")}
          </Txt>
        </View>
      ) : null}

      {step === 1 ? (
        <>
          <Field label={t("field_title")}>
            <Input
              value={title}
              onChangeText={setTitle}
              placeholder={t("field_title_placeholder")}
              maxLength={160}
              accessibilityLabel={t("field_title")}
            />
          </Field>

          <Field label={t("field_category")}>
            <View style={styles.chipWrap}>
              {DISCOVERY_CATEGORIES.map((item) => (
                <Chip
                  key={item}
                  label={categoryLabel(t, item)}
                  active={category === item}
                  onPress={() => setCategory(category === item ? null : item)}
                />
              ))}
            </View>
          </Field>

          <Field label={t("field_summary")} hint={t("common_optional")}>
            <Input
              value={summary}
              onChangeText={setSummary}
              placeholder={t("field_summary_placeholder")}
              multiline
              maxLength={1000}
              accessibilityLabel={t("field_summary")}
            />
          </Field>

          <Field
            label={t("field_location")}
            optional
            error={locationError ? t("field_location_failed") : undefined}
          >
            <Input
              value={locationLabel}
              onChangeText={(value) => {
                setLocationLabel(value);
                setCoords(null);
              }}
              placeholder={t("field_location_placeholder")}
              accessibilityLabel={t("field_location")}
            />
            <Button
              label={t(locating ? "field_locating" : "field_use_location")}
              icon={Crosshair}
              variant="secondary"
              size="sm"
              loading={locating}
              onPress={locate}
            />
          </Field>

          <Field
            label={t("field_photo")}
            optional
            error={photoError ? t("error_photo") : undefined}
          >
            {photoUri ? (
              <View style={styles.photoWrap}>
                <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
                <View style={styles.photoRemove}>
                  <IconButton
                    icon={X}
                    label={t("field_photo_remove")}
                    variant="ink"
                    size={32}
                    onPress={() => setPhotoUri(null)}
                  />
                </View>
              </View>
            ) : (
              <View style={[styles.photoPlaceholder, { borderColor: theme.border }]}>
                <ImagePlus size={22} color={theme.muted} />
                <Txt variant="caption" color={theme.muted}>
                  {t("photo_tap")}
                </Txt>
              </View>
            )}
            <View style={styles.photoActions}>
              <Button
                label={t("field_photo_camera")}
                icon={Camera}
                size="sm"
                variant="secondary"
                onPress={() => pickPhoto("camera")}
              />
              <Button
                label={t("field_photo_library")}
                icon={ImagePlus}
                size="sm"
                variant="secondary"
                onPress={() => pickPhoto("library")}
              />
            </View>
          </Field>

          <View style={styles.observedRow}>
            <CalendarClock size={15} color={theme.muted} />
            <Txt variant="caption" color={theme.muted}>
              {t("field_observed")} · {formatRelative(observedAt, locale)}
            </Txt>
          </View>
        </>
      ) : (
        <>
          <View style={styles.enrichHeading}>
            <Txt variant="heading">{t("enrich_title")}</Txt>
            <Txt variant="small" color={theme.textSecondary}>
              {t("enrich_body")}
            </Txt>
          </View>

          <Field label={t("field_description")} optional>
            <Input
              value={description}
              onChangeText={setDescription}
              placeholder={t("field_description_placeholder")}
              multiline
              maxLength={10_000}
              style={styles.descriptionInput}
              accessibilityLabel={t("field_description")}
            />
          </Field>

          <Field label={t("field_sources")} optional>
            <View style={styles.sourceList}>
              {sources.map((source) => (
                <View key={source.id} style={styles.sourceRow}>
                  <Input
                    value={source.value}
                    onChangeText={(value) =>
                      setSources((prev) =>
                        prev.map((item) => (item.id === source.id ? { ...item, value } : item)),
                      )
                    }
                    placeholder={t("field_source_placeholder")}
                    style={styles.flex}
                    accessibilityLabel={t("field_sources")}
                  />
                  {sources.length > 1 ? (
                    <IconButton
                      icon={Trash2}
                      label={t("source_remove")}
                      variant="plain"
                      size={38}
                      onPress={() =>
                        setSources((prev) => prev.filter((item) => item.id !== source.id))
                      }
                    />
                  ) : null}
                </View>
              ))}
            </View>
            <Button
              label={t("action_add_source")}
              icon={Plus}
              variant="ghost"
              size="sm"
              onPress={() => setSources((prev) => [...prev, newSource()])}
            />
          </Field>

          <Field label={t("field_method")} optional>
            <Input
              value={method}
              onChangeText={setMethod}
              placeholder={t("field_method_placeholder")}
              maxLength={500}
              accessibilityLabel={t("field_method")}
            />
          </Field>
        </>
      )}

      {error ? (
        <View style={styles.errorBanner}>
          <Txt variant="smallStrong" color="#B3261E">
            {error}
          </Txt>
        </View>
      ) : null}

      <View style={styles.actions}>
        {step === 1 ? (
          <Button label={t("action_continue")} full onPress={goEnrich} />
        ) : (
          <>
            <Button
              label={t("action_register")}
              icon={CheckCircle2}
              full
              onPress={() => persist("registered")}
            />
            <Button
              label={t("action_back")}
              variant="secondary"
              full
              onPress={() => {
                setStep(1);
                scrollRef.current?.scrollTo({ y: 0, animated: true });
              }}
            />
          </>
        )}
        <Button
          label={t("action_save_draft")}
          variant="ghost"
          full
          onPress={() => persist("draft")}
        />
      </View>

      <View style={styles.offlineRow}>
        <View style={[styles.offlineDot, { backgroundColor: theme.accent }]} />
        <Txt variant="caption" color={theme.muted}>
          {t("offline_badge")} · {t("common_demo")}
        </Txt>
      </View>

      {step === 1 ? (
        <View style={styles.drafts}>
          <SectionHeader
            title={t("drafts_title")}
            actionLabel={drafts.length > 0 ? t("drafts_count", { n: drafts.length }) : undefined}
          />
          {drafts.length === 0 ? (
            <Txt variant="small" color={theme.muted}>
              {t("drafts_empty")}
            </Txt>
          ) : (
            <View style={styles.draftList}>
              {drafts.map((draft) => (
                <Card key={draft.clientId} style={styles.draftCard}>
                  <Pressable
                    onPress={() => loadDraft(draft)}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.draftMain, pressed && styles.pressed]}
                  >
                    <View style={styles.flex}>
                      <Txt variant="smallStrong" numberOfLines={1}>
                        {draft.title}
                      </Txt>
                      <Txt variant="caption" color={theme.muted}>
                        {draft.category ? `${categoryLabel(t, draft.category)} · ` : ""}
                        {formatRelative(draft.createdAt, locale)}
                      </Txt>
                    </View>
                    <StatusBadge status={draft.status} />
                  </Pressable>
                  {confirmDelete === draft.clientId ? (
                    <View style={styles.deleteConfirm}>
                      <Txt variant="caption" color={theme.muted} style={styles.flex}>
                        {t("delete_draft_title")}
                      </Txt>
                      <Button
                        label={t("action_delete")}
                        size="sm"
                        variant="danger"
                        onPress={() => {
                          removeDraft(draft.clientId);
                          setConfirmDelete(null);
                          if (editingId === draft.clientId) resetForm();
                        }}
                      />
                      <Button
                        label={t("action_cancel")}
                        size="sm"
                        variant="ghost"
                        onPress={() => setConfirmDelete(null)}
                      />
                    </View>
                  ) : (
                    <IconButton
                      icon={Trash2}
                      label={t("action_delete")}
                      variant="plain"
                      size={32}
                      onPress={() => setConfirmDelete(draft.clientId)}
                    />
                  )}
                </Card>
              ))}
            </View>
          )}
        </View>
      ) : null}
    </Screen>
  );
}

function StepPill({ active, index, label }: { active: boolean; index: number; label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.stepPill}>
      <View
        style={[
          styles.stepNumber,
          {
            backgroundColor: active ? theme.text : theme.surface,
          },
        ]}
      >
        <Txt
          variant="caption"
          color={active ? theme.background : theme.muted}
          style={styles.stepNumberText}
        >
          {index}
        </Txt>
      </View>
      <Txt variant="smallStrong" color={active ? theme.text : theme.muted}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heading: { gap: Spacing.two },
  steps: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  stepPill: { flexDirection: "row", alignItems: "center", gap: 7 },
  stepNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: { fontSize: 10 },
  stepLine: { flex: 1, height: 1 },
  savedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.md,
  },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  photoWrap: { position: "relative" },
  photo: { width: "100%", height: 180, borderRadius: Radius.md },
  photoRemove: { position: "absolute", top: 8, right: 8 },
  photoPlaceholder: {
    height: 120,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.one,
  },
  photoActions: { flexDirection: "row", gap: Spacing.two },
  observedRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  enrichHeading: { gap: Spacing.one },
  descriptionInput: { minHeight: 130 },
  sourceList: { gap: Spacing.two },
  sourceRow: { flexDirection: "row", alignItems: "center", gap: Spacing.one },
  errorBanner: {
    backgroundColor: "#FDECEC",
    borderRadius: Radius.md,
    padding: Spacing.three,
  },
  actions: { gap: Spacing.two },
  offlineRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  offlineDot: { width: 6, height: 6, borderRadius: 3 },
  drafts: { gap: Spacing.three },
  draftList: { gap: Spacing.two },
  draftCard: { paddingVertical: Spacing.two, gap: Spacing.one },
  draftMain: { flexDirection: "row", alignItems: "center", gap: Spacing.two, paddingVertical: 2 },
  pressed: { opacity: 0.7 },
  deleteConfirm: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingTop: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E4E6E6",
  },
  success: { flex: 1, justifyContent: "center", gap: Spacing.two, paddingTop: Spacing.six },
  successIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: Spacing.two,
  },
  centerText: { textAlign: "center" },
  successActions: { gap: Spacing.two, marginTop: Spacing.four },
});
