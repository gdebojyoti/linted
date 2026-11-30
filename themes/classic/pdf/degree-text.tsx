import { Text } from "@react-pdf/renderer";
import { styles } from "./styles";

/**
 * "BSc in Computer Science", with "in" muted; either half alone shows on its
 * own. Goes inside a Text.
 */
export function DegreeText({ degree, fieldOfStudy }: { degree: string; fieldOfStudy: string }) {
  if (!degree || !fieldOfStudy) return <>{degree || fieldOfStudy}</>;
  return (
    <>
      {degree}
      <Text style={styles.muted}> in </Text>
      {fieldOfStudy}
    </>
  );
}
