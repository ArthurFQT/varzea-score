import { useState } from "react";
import { AppShell, type AppScreen } from "./components/layout/AppShell";
import { AdminUsersPanel } from "./components/admin/AdminUsersPanel";
import { DashboardScreen } from "./components/events/DashboardScreen";
import { PlayerDatabasePanel } from "./components/PlayerDatabasePanel";
import { StepIndicator } from "./components/StepIndicator";
import { PasteStep } from "./components/steps/PasteStep";
import { RatingsStep } from "./components/steps/RatingsStep";
import { ReviewStep } from "./components/steps/ReviewStep";
import { TeamsStep } from "./components/steps/TeamsStep";
import { MatchPanel } from "./components/steps/MatchPanel";
import { Alert } from "./components/ui/Alert";
import { ScreenHeadline } from "./components/ui/ScreenHeadline";
import { useConfirmDialog } from "./hooks/useConfirmDialog";
import { useCopyToClipboard } from "./hooks/useCopyToClipboard";
import { useDrawFlow } from "./hooks/useDrawFlow";
import { usePlayerDatabase } from "./hooks/usePlayerDatabase";
import { usePromptDialog } from "./hooks/usePromptDialog";
import { buildShareText } from "./utils/shareText";

export default function App() {
  const [screen, setScreen] = useState<AppScreen>("agenda");
  const [showDbPanel, setShowDbPanel] = useState(false);
  const [showUsersPanel, setShowUsersPanel] = useState(false);

  const {
    db,
    loaded: dbLoaded,
    error: dbError,
    rateMany,
    updateStars,
    updatePosition,
    removePlayer,
    importDatabase,
  } = usePlayerDatabase();
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { prompt, dialog: promptDialog } = usePromptDialog();
  const { copied, copy } = useCopyToClipboard();

  const drawFlow = useDrawFlow({ db, rateMany, confirm, prompt, navigateTo: setScreen });

  return (
    <AppShell
      screen={screen}
      onNavigate={(nextScreen) => {
        if (nextScreen === "teams") drawFlow.setStep("teams");
        setScreen(nextScreen);
      }}
      onPrepare={drawFlow.openPrepareScreen}
      showDbPanel={showDbPanel}
      onToggleDatabase={() => setShowDbPanel((visible) => !visible)}
      showUsersPanel={showUsersPanel}
      onToggleUsers={() => setShowUsersPanel((visible) => !visible)}
    >
      {drawFlow.drawLoadStatus && <Alert className="mb-4">{drawFlow.drawLoadStatus}</Alert>}

      {showDbPanel && (
        <PlayerDatabasePanel
          db={db}
          onUpdateStars={updateStars}
          onUpdatePosition={updatePosition}
          onRemove={removePlayer}
          onImport={importDatabase}
          onClose={() => setShowDbPanel(false)}
        />
      )}

      {showUsersPanel && <AdminUsersPanel onClose={() => setShowUsersPanel(false)} />}

      {dbError && (
        <Alert tone="warning" className="mb-4">
          {dbError} Rode a API com npm run dev.
        </Alert>
      )}

      {screen === "agenda" && (
        <DashboardScreen
          onOpenEvent={(event) => {
            drawFlow.openEvent(event);
            setScreen("prepare");
          }}
        />
      )}

      {screen === "prepare" && (
        <>
          <ScreenHeadline eyebrow="Antes da bola rolar" title="Preparar" className="mb-5" />
          <StepIndicator current={drawFlow.step} />
        </>
      )}

      {screen === "prepare" && drawFlow.step === "paste" && (
        <PasteStep
          value={drawFlow.rawText}
          onChange={drawFlow.setRawText}
          onSubmit={drawFlow.handleParse}
          signupWindow={drawFlow.signupWindow}
          signupStatus={drawFlow.signupStatus}
          confirmedCount={drawFlow.players.filter((p) => p.signupId).length + drawFlow.goalkeepers.filter((g) => g.signupId).length}
          onOpenSignupWindow={drawFlow.handleOpenSignupWindow}
          onUpdateSignupWindow={drawFlow.handleUpdateSignupWindow}
          onUpdateSignupWindowLimits={drawFlow.handleUpdateSignupWindowLimits}
          onCloseSignupWindow={drawFlow.handleCloseSignupWindow}
          onRefreshSignups={drawFlow.refreshSignups}
        />
      )}

      {screen === "prepare" && drawFlow.step === "review" && (
        <ReviewStep
          players={drawFlow.players}
          goalkeepers={drawFlow.goalkeepers}
          onPlayersChange={drawFlow.setPlayers}
          onGoalkeepersChange={drawFlow.setGoalkeepers}
          onAddPlayer={drawFlow.addManualPlayer}
          onAddGoalkeeper={drawFlow.addManualGoalkeeper}
          onBack={() => drawFlow.setStep("paste")}
          onNext={() => drawFlow.setStep("ratings")}
          playerDatabase={db}
          onLinkPlayer={drawFlow.handleLinkSignupToPlayer}
        />
      )}

      {screen === "prepare" && drawFlow.step === "ratings" && dbLoaded && (
        <RatingsStep
          roster={drawFlow.roster}
          pendingStars={drawFlow.pendingStars}
          onPendingStarsChange={(key, stars) => drawFlow.setPendingStars((prev) => ({ ...prev, [key]: stars }))}
          saveStatus={drawFlow.saveStatus}
          onBack={() => drawFlow.setStep("review")}
          onConfirm={drawFlow.handleConfirmRatings}
        />
      )}

      {screen === "teams" && (
        <>
        <ScreenHeadline eyebrow="Sorteio pronto" title="Times" className="mb-5" />
        <TeamsStep
          playersPerTeam={drawFlow.playersPerTeam}
          onPlayersPerTeamChange={drawFlow.setPlayersPerTeam}
          goalkeepers={drawFlow.ratedGoalkeepers}
          useGoalkeepers={drawFlow.useGoalkeepers}
          onUseGoalkeepersChange={drawFlow.setUseGoalkeepers}
          outfieldCount={drawFlow.ratedOutfield.length}
          teams={drawFlow.teams}
          playerDatabase={db}
          drawEventId={drawFlow.drawEventId}
          goalkeeperLeftover={drawFlow.goalkeeperLeftover}
          copied={copied}
          saveStatus={drawFlow.saveStatus}
          onGenerate={drawFlow.handleGenerateTeams}
          onCopy={() => drawFlow.teams && copy(buildShareText(drawFlow.teams, drawFlow.useGoalkeepers))}
          onMovePlayer={drawFlow.handleMovePlayer}
          onTeamNameChange={drawFlow.handleTeamNameChange}
          onCaptainChange={drawFlow.handleCaptainChange}
          onTeamColorChange={drawFlow.handleTeamColorChange}
          onAddPlayerToTeam={drawFlow.handleAddPlayerToTeam}
          onAddTeam={drawFlow.handleAddTeam}
          onSaveEdits={drawFlow.handleSaveTeamEdits}
          onGoToMatch={() => setScreen("match")}
          onBack={() => {
            drawFlow.setStep("ratings");
            setScreen("prepare");
          }}
        />
        </>
      )}

      {(screen === "match" || screen === "tournament") && (
        <MatchPanel
          drawEventId={drawFlow.drawEventId}
          teams={drawFlow.teams || []}
          initialTab={screen === "tournament" ? "tournament" : "setup"}
        />
      )}
      {confirmDialog}
      {promptDialog}
    </AppShell>
  );
}
