export type PlayerGuideSection = {
  title: string;
  paragraphs: string[];
};

export type PlayerGuide = {
  title: string;
  sections: PlayerGuideSection[];
};