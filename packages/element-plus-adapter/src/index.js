// Library Configs
import basicLibrary from "./jsonConfig/library/basic.json";
import formLibrary from "./jsonConfig/library/form.json";
import dataLibrary from "./jsonConfig/library/data.json";
import othersLibrary from "./jsonConfig/library/others.json";
import htmlLibrary from "./jsonConfig/library/html.json";
import navigationLibrary from "./jsonConfig/library/navigation.json";
import feedbackLibrary from "./jsonConfig/library/feedback.json";

// Attribute Configs
import basicAttribute from "./jsonConfig/attributes/basic.json";
import formAttribute from "./jsonConfig/attributes/form.json";
import dataAttribute from "./jsonConfig/attributes/data.json";
import othersAttribute from "./jsonConfig/attributes/others.json";
import navigationAttribute from "./jsonConfig/attributes/navigation.json";
import feedbackAttribute from "./jsonConfig/attributes/feedback.json";

// Page Components
import EmPageElTable from "./designPageComponents/EmPageElTable.vue";
import EmPageElTableColumn from "./designPageComponents/EmPageElTableColumn.vue";
import EmPageElDescriptions from "./designPageComponents/EmPageElDescriptions.vue";
import EmPageElDescriptionsItem from "./designPageComponents/EmPageElDescriptionsItem.vue";
import EmPageElCarousel from "./designPageComponents/EmPageElCarousel.vue";
import EmPageElCarouselItem from "./designPageComponents/EmPageElCarouselItem.vue";
import EmPageElTimeline from "./designPageComponents/EmPageElTimeline.vue";
import EmPageElTimelineItem from "./designPageComponents/EmPageElTimelineItem.vue";
import EmPageElDialog from "./designPageComponents/EmPageElDialog.vue";
import EmPageElDrawer from "./designPageComponents/EmPageElDrawer.vue";
import EmPageText from "./designPageComponents/EmPageText.vue";
import EmIcon from "./designPageComponents/EmIcon.vue";

// Panel Components
import EmTableColumnsPanel from "./designPanelComponents/EmTableColumnsPanel.vue";
import EmObjectFormPanel from "./designPanelComponents/EmObjectFormPanel.vue";
import EmObjectEditor from "./designPanelComponents/EmObjectEditor.vue";
import EmArrayEditor from "./designPanelComponents/EmArrayEditor.vue";
import EmRulesEditor from "./designPanelComponents/EmRulesEditor.vue";
import EmIconSelector from "./designPanelComponents/EmIconSelector.vue";

export const libraries = {
  basicLibrary,
  formLibrary,
  dataLibrary,
  othersLibrary,
  htmlLibrary,
  navigationLibrary,
  feedbackLibrary
};

export const attributes = {
  basicAttribute,
  formAttribute,
  dataAttribute,
  othersAttribute,
  navigationAttribute,
  feedbackAttribute
};

export const pageComponents = {
  EmPageElTable,
  EmPageElTableColumn,
  EmPageElDescriptions,
  EmPageElDescriptionsItem,
  EmPageElCarousel,
  EmPageElCarouselItem,
  EmPageElTimeline,
  EmPageElTimelineItem,
  EmPageElDialog,
  EmPageElDrawer,
  EmPageText,
  EmIcon,
};

export const panelComponents = {
  EmTableColumnsPanel,
  EmObjectFormPanel,
  EmObjectEditor,
  EmArrayEditor,
  EmRulesEditor,
  EmIconSelector
};

// Also export individually if needed
export {
  basicLibrary, formLibrary, dataLibrary, othersLibrary, htmlLibrary, navigationLibrary, feedbackLibrary,
  basicAttribute, formAttribute, dataAttribute, othersAttribute, navigationAttribute, feedbackAttribute,
  EmPageElTable, EmPageElTableColumn, EmPageElDescriptions, EmPageElDescriptionsItem, EmPageElCarousel, EmPageElCarouselItem, EmPageElTimeline, EmPageElTimelineItem, EmPageElDialog, EmPageElDrawer, EmPageText, EmIcon,
  EmTableColumnsPanel, EmObjectFormPanel, EmObjectEditor, EmArrayEditor, EmRulesEditor, EmIconSelector
};
