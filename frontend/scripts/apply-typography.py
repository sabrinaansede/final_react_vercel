import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "src"


def patch(css: str, selector: str, token: str) -> str:
    esc = re.escape(selector)
    pattern = rf"({esc}\s*\{{[^{{}}]*?font-size:\s*)[^;]+"
    replacement = rf"\1var({token})"
    updated, n = re.subn(pattern, replacement, css, flags=re.DOTALL)
    print(f"  {selector} -> {token} ({n})")
    return updated


def apply(rel: str, mapping: list[tuple[str, str]]) -> None:
    path = ROOT / rel
    css = path.read_text(encoding="utf-8")
    print(path.name)
    for selector, token in mapping:
        css = patch(css, selector, token)
    path.write_text(css, encoding="utf-8")


apply("styles/home.css", [
    (".home-header-content h1", "--font-size-h1"),
    (".home-header-subtitle", "--font-size-subtitle"),
    (".home-quick-action-content h3", "--font-size-h3"),
    (".home-quick-action-content p", "--font-size-label"),
    (".home-mood-header h2", "--font-size-h2"),
    (".home-mood-header p", "--font-size-meta"),
    (".home-mood-selected", "--font-size-meta"),
    (".section-header-new h2", "--font-size-h2"),
    (".section-subtitle-new", "--font-size-meta"),
    (".section-link-new", "--font-size-meta"),
    (".home-for-you-content h3", "--font-size-h3"),
    (".home-emergency-btn", "--font-size-body"),
])

apply("styles/checklist.css", [
    (".checklist-title-new", "--font-size-h1"),
    (".checklist-subtitle-new", "--font-size-subtitle"),
    (".checklist-create-btn-solid", "--font-size-button"),
    (".categoria-title-checklist", "--font-size-h3"),
    (".categoria-description-checklist", "--font-size-meta"),
    (".checklist-detail-title-mobile", "--font-size-h2"),
    (".checklist-detail-description-mobile", "--font-size-body"),
    (".checklist-task-title-mobile", "--font-size-body"),
    (".completion-title-mobile", "--font-size-h2"),
    (".checklist-card-title", "--font-size-h3"),
    (".checklist-info h3", "--font-size-h3"),
    (".checklist-title-section h2", "--font-size-h2"),
    (".tasks-header h3", "--font-size-h3"),
    (".recommendations-header h3", "--font-size-h3"),
    (".modal-title", "--font-size-h2"),
])

apply("styles/profesionales.css", [
    (".header-text-new h1", "--font-size-h1"),
    (".section-header-new h2", "--font-size-h2"),
    (".specialty-content-new h3", "--font-size-h3"),
    (".specialty-content-new p", "--font-size-meta"),
    (".list-header-new h2", "--font-size-h2"),
    (".list-header-new p", "--font-size-meta"),
    (".professional-name-new h3", "--font-size-h3"),
    (".filters-header-new h3", "--font-size-h3"),
    (".modal-header-info-new h2", "--font-size-h2"),
    (".modal-section-new h3", "--font-size-h3"),
])

apply("styles/comunidad.css", [
    (".comunidad-header-left h1", "--font-size-h1"),
    (".comunidad-header-description", "--font-size-body"),
    (".comunidad-empty-title", "--font-size-h3"),
    (".comunidad-empty-text", "--font-size-meta"),
    (".comunidad-edit-modal-title", "--font-size-h3"),
    (".comunidad-edit-modal-subtitle", "--font-size-meta"),
    (".comunidad-delete-modal-title", "--font-size-h3"),
])

apply("styles/tecnicas-autorregulacion.css", [
    (".ayuda-header h2", "--font-size-h2"),
    (".ayuda-subtitle", "--font-size-meta"),
    (".ayuda-title", "--font-size-subtitle"),
    (".ayuda-description", "--font-size-label"),
    (".acceso-title", "--font-size-h3"),
    (".acceso-description", "--font-size-meta"),
    (".catalogo-header h2", "--font-size-h2"),
    (".technique-title", "--font-size-h3"),
    (".technique-description", "--font-size-meta"),
    (".technique-modal-title", "--font-size-h2"),
    (".technique-modal-description", "--font-size-body"),
    (".technique-modal-instructions h3", "--font-size-h3"),
])

apply("styles/informacion-autismo.css", [
    (".header-content-new h1", "--font-size-h1"),
    (".header-subtitle-new", "--font-size-subtitle"),
    (".header-description-new", "--font-size-body"),
    (".section-header-new h2", "--font-size-h2"),
    (".category-title", "--font-size-h3"),
    (".category-description", "--font-size-meta"),
    (".section-title", "--font-size-h2"),
    (".section-subtitle", "--font-size-subtitle"),
    (".info-text", "--font-size-body"),
    (".info-card-title", "--font-size-h3"),
    (".info-card-text", "--font-size-body"),
    (".accompaniment-title", "--font-size-h3"),
    (".accompaniment-text", "--font-size-meta"),
])

apply("styles/Notificaciones.css", [
    (".notificaciones-title", "--font-size-h1"),
    (".notificaciones-counter", "--font-size-meta"),
    (".notification-title", "--font-size-h3"),
    (".notifications-section-header", "--font-size-h2"),
    (".notifications-empty-text", "--font-size-body"),
])

apply("styles/CentroInformacion.css", [
    (".info-title", "--font-size-h1"),
    (".info-description", "--font-size-body"),
    (".category-title", "--font-size-h3"),
    (".category-description", "--font-size-meta"),
    (".article-title", "--font-size-h2"),
])

apply("components/dashboard/Dashboard.css", [
    (".user-info h1", "--font-size-h1"),
    (".user-email", "--font-size-meta"),
    (".member-since", "--font-size-meta"),
    (".section-title", "--font-size-h2"),
    (".section-subtitle", "--font-size-subtitle"),
    (".wellness-content h3", "--font-size-h3"),
    (".activity-card-content h3", "--font-size-h3"),
    (".preference-content h3", "--font-size-h3"),
    (".main-header h2", "--font-size-h2"),
    (".place-info h3", "--font-size-h3"),
    (".quick-action-card h3", "--font-size-h3"),
])

apply("components/mapalugares.css", [
    (".place-card-header h3", "--font-size-h3"),
    (".sidebar-title", "--font-size-h2"),
    (".add-place-title", "--font-size-h3"),
    (".add-place-description", "--font-size-meta"),
    (".add-place-modal-title", "--font-size-h2"),
    (".place-bottom-sheet-title", "--font-size-h2"),
])

apply("components/AuthLanding.css", [
    (".auth-title", "--font-size-h1"),
    (".auth-label", "--font-size-meta"),
    (".auth-input", "--font-size-input"),
    (".auth-button", "--font-size-button"),
])

apply("components/OnboardingProfileType.css", [
    (".profile-type-title", "--font-size-h1"),
    (".profile-type-subtitle", "--font-size-subtitle"),
])

apply("components/OnboardingPreferences.css", [
    (".preferences-title", "--font-size-h1"),
    (".preferences-subtitle", "--font-size-subtitle"),
])

apply("components/Boti.css", [
    (".boti-greeting", "--font-size-h2"),
    (".boti-message", "--font-size-body"),
])

apply("components/FlipCard.css", [
    (".flip-card-title", "--font-size-h3"),
    (".flip-back-title", "--font-size-h3"),
    (".flip-explanation", "--font-size-body"),
    (".flip-steps-title", "--font-size-h3"),
    (".flip-step-item", "--font-size-body"),
])
