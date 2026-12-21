import { Composition } from "remotion";
import { Video, VideoProps } from "./Video";
import nightCampfire from "../styles/night-campfire.json";
import starryNight from "../styles/starry-night.json";
import campfire from "../styles/campfire.json";
import sample from "../videos/hasbiyallah.json";

const styles = { "night-campfire": nightCampfire, "starry-night": starryNight, campfire };

export const Root = () => (
  <>
    {Object.entries(styles).map(([id, style]) => (
      <Composition
        key={id}
        id={id}
        component={Video}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={900}
        defaultProps={{ video: sample, style } as VideoProps}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.video.durationSeconds * 30) })}
      />
    ))}
  </>
);
