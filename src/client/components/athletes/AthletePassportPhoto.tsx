import { api } from "@/utils/api";
import { ContentType } from "@/utils/contentTypes";
import Rotator from "exif-auto-rotate";
import { Camera } from "lucide-react";
import { useState } from "react";
import Dropzone from "react-dropzone";
import { Lightbox } from "../general/Lightbox";
import { Avatar, AvatarFallback, AvatarImage } from "../shadcn/Avatar";

const img =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=928&q=80";

export const AthletePassportPhoto = ({ id }: { id?: number }) => {
  const { data: athlete } = api.athlete.getById.useQuery(
    { id: id! },
    { enabled: !!id }
  );

  const utils = api.useContext();
  const { mutateAsync: getPassportPhotoPutUrl } =
    api.athlete.getPassportPhotoPutUrl.useMutation();

  const resizeAndUploadImage = async (file: File) => {
    console.log({ id });

    if (!id) return;

    let rotatedFile;
    try {
      rotatedFile = await Rotator.createRotatedImageAsync(file, "blob");
    } catch (err) {
      console.warn("Failed to rotate image. Proceeding without rotation.");
      rotatedFile = file;
    }

    const resizedBuffer = await scaleImage(rotatedFile, 300, 400);
    const blob = new Blob([resizedBuffer], { type: file.type });

    const url = await getPassportPhotoPutUrl({
      athleteId: id,
      contentType: file.type,
    });
    console.log({ url });

    const response = await fetch(url, {
      method: "PUT",
      body: blob,
      headers: {
        "Content-Type": file.type,
      },
    });

    utils.athlete.invalidate();
  };

  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      <Lightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        src={athlete?.passportPhotoGetUrl ?? ""}
        alt=""
      />
      <div className="flex items-start justify-start p-2">
        <Dropzone
          multiple={false}
          accept={{
            [ContentType.JPG]: [".jpg", ".jpeg"],
          }}
          onDrop={async (acceptedFiles) => {
            if (acceptedFiles.length) {
              const file = acceptedFiles[0]!;
              await resizeAndUploadImage(file);
            }
          }}
        >
          {({ getRootProps, getInputProps }) => (
            <div className="relative cursor-pointer">
              <Avatar className="w-28 h-28">
                {!!athlete?.passportPhotoGetUrl && (
                  <AvatarImage
                    className="w-full h-full object-cover"
                    src={athlete?.passportPhotoGetUrl}
                    onClick={() => setLightboxOpen(true)}
                  />
                )}
                <AvatarFallback className="bg-secondary text-muted-foreground border border-dashed border-gray-400">
                  Photo
                </AvatarFallback>
              </Avatar>
              <div
                {...getRootProps()}
                className="absolute bottom-0 right-0 flex items-center justify-center w-10 h-10 bg-[#0e84d4] text-white rounded-full"
              >
                <input {...getInputProps()} />
                <Camera />
              </div>
            </div>
          )}
        </Dropzone>
      </div>
    </>
  );
};

export const scaleImage = async (
  file: Blob,
  targetWidth: number,
  targetHeight: number
): Promise<Uint8Array> => {
  return new Promise((resolve, reject) => {
    let img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = function () {
      URL.revokeObjectURL(img.src);
      const aspectRatio = img.width / img.height;
      const targetAspectRatio = targetWidth / targetHeight;

      let startX = 0;
      let startY = 0;
      let width = img.width;
      let height = img.height;

      // Determine which dimension to crop by comparing the aspect ratios
      if (aspectRatio > targetAspectRatio) {
        // crop horizontally
        width = img.height * targetAspectRatio;
        startX = (img.width - width) / 2;
      } else {
        // crop vertically
        height = img.width / targetAspectRatio;
        startY = (img.height - height) / 2;
      }

      // Create a canvas to draw the cropped image
      let canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      let ctx = canvas.getContext("2d");
      ctx!.drawImage(
        img,
        startX,
        startY,
        width,
        height,
        0,
        0,
        targetWidth,
        targetHeight
      );

      // Convert the canvas data to a blob, then to an array buffer, and finally to a Uint8Array
      canvas.toBlob((blob) => {
        let reader = new FileReader();
        reader.onloadend = function () {
          let arrayBuffer = reader.result;
          // @ts-ignore
          let uint8Array = new Uint8Array(arrayBuffer);
          resolve(uint8Array);
        };
        reader.onerror = reject;
        // @ts-ignore
        reader.readAsArrayBuffer(blob);
      }, "image/jpeg");
    };
    img.onerror = reject;
  });
};
