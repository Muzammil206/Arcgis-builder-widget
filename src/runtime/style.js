import { css } from "jimu-core"

export const getStyle = (theme) => {
  return css`
    .widget-recovery-tracker {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      background: ${theme.colors.palette.light[100]};
      position: relative;
      overflow: hidden;
      font-family: ${theme.typography.fontFamilyBase};
    }

    .selection-pane {
      padding: ${theme.sizes[4]};
      background: ${theme.colors.white};
      border-radius: ${theme.borderRadiuses.lg};
      box-shadow: ${theme.boxShadows.lg};
      margin: ${theme.sizes[4]};
      transition: all 0.3s ease-in-out;
      border: 1px solid ${theme.colors.palette.light[300]};
    }

    .selection-pane.floating {
      position: absolute;
      top: ${theme.sizes[4]};
      left: ${theme.sizes[4]};
      width: 350px;
      z-index: 1000;
      max-height: calc(100vh - ${theme.sizes[8]});
      overflow-y: auto;
    }

    .selection-pane.centered {
      flex: 1;
      max-width: 600px;
      margin: auto;
      align-self: center;
    }

    .selection-header {
      text-align: center;
      margin-bottom: ${theme.sizes[6]};
      border-bottom: 1px solid ${theme.colors.palette.light[200]};
      padding-bottom: ${theme.sizes[4]};
    }

    .selection-header h2 {
      color: ${theme.colors.palette.dark[800]};
      font-weight: ${theme.typography.weights.bold};
      margin-bottom: ${theme.sizes[2]};
      font-size: ${theme.typography.sizes.lg};
      display: flex;
      align-items: center;
      justify-content: center;
      gap: ${theme.sizes[2]};
    }

    .selection-header p {
      color: ${theme.colors.palette.dark[600]};
      font-size: ${theme.typography.sizes.sm};
      margin: 0;
    }

    .dropdown-container {
      margin-bottom: ${theme.sizes[4]};
    }

    .dropdown-container label {
      display: block;
      margin-bottom: ${theme.sizes[1]};
      font-weight: ${theme.typography.weights.medium};
      color: ${theme.colors.palette.dark[700]};
      font-size: ${theme.typography.sizes.sm};
    }

    .dropdown-container .jimu-input,
    .dropdown-container .dropdown-button {
      width: 100%;
      border-radius: ${theme.borderRadiuses.md};
      border: 2px solid ${theme.colors.palette.light[400]};
      transition: all 0.2s ease;
      min-height: 40px;
    }

    .dropdown-container .jimu-input:focus,
    .dropdown-container .dropdown-button:focus {
      border-color: ${theme.colors.primary};
      box-shadow: 0 0 0 3px ${theme.colors.primary}25;
      outline: none;
    }

    .dropdown-container .jimu-input:disabled,
    .dropdown-container .dropdown-button:disabled {
      background-color: ${theme.colors.palette.light[100]};
      color: ${theme.colors.palette.dark[400]};
      cursor: not-allowed;
    }

    .button-group {
      display: flex;
      gap: ${theme.sizes[2]};
      margin-top: ${theme.sizes[4]};
      padding-top: ${theme.sizes[4]};
      border-top: 1px solid ${theme.colors.palette.light[200]};
    }

    .button-group .jimu-btn {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: ${theme.sizes[1]};
      font-weight: ${theme.typography.weights.medium};
      border-radius: ${theme.borderRadiuses.md};
      transition: all 0.2s ease;
    }

    .button-group .jimu-btn:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: ${theme.boxShadows.md};
    }

    .map-container {
      flex: 1;
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
    }

    .map-container.hidden {
      transform: translateY(100%);
      opacity: 0;
    }

    .map-container.visible {
      transform: translateY(0);
      opacity: 1;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 100%;
      gap: ${theme.sizes[3]};
    }

    .loading-container p {
      color: ${theme.colors.palette.dark[600]};
      font-size: ${theme.typography.sizes.sm};
      margin: 0;
    }

    .transition-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: ${theme.colors.white}90;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 999;
      transition: opacity 0.3s ease;
    }

    .error-container {
      padding: ${theme.sizes[4]};
      text-align: center;
    }

    .error-container .jimu-alert {
      margin-bottom: ${theme.sizes[4]};
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .selection-pane.floating {
        position: relative;
        width: 100%;
        margin: ${theme.sizes[2]};
      }

      .selection-pane {
        margin: ${theme.sizes[2]};
        padding: ${theme.sizes[3]};
      }

      .button-group {
        flex-direction: column;
      }

      .selection-header h2 {
        font-size: ${theme.typography.sizes.base};
      }
    }

    /* Animation keyframes */
    @keyframes slideUp {
      from {
        transform: translateY(100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    @keyframes slideDown {
      from {
        transform: translateY(0);
        opacity: 1;
      }
      to {
        transform: translateY(100%);
        opacity: 0;
      }
    }

    .map-container.animating-in {
      animation: slideUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }

    .map-container.animating-out {
      animation: slideDown 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }

    /* Custom scrollbar for floating pane */
    .selection-pane.floating::-webkit-scrollbar {
      width: 6px;
    }

    .selection-pane.floating::-webkit-scrollbar-track {
      background: ${theme.colors.palette.light[100]};
      border-radius: 3px;
    }

    .selection-pane.floating::-webkit-scrollbar-thumb {
      background: ${theme.colors.palette.light[400]};
      border-radius: 3px;
    }

    .selection-pane.floating::-webkit-scrollbar-thumb:hover {
      background: ${theme.colors.palette.light[500]};
    }
  `
}
