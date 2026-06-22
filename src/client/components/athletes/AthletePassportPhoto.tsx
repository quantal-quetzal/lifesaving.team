import { api } from "@/utils/api";
import { ContentType } from "@/utils/contentTypes";
import Rotator from "exif-auto-rotate";
import { Camera } from "lucide-react";
import { useState } from "react";
import Dropzone from "react-dropzone";
import { Lightbox } from "../general/Lightbox";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/Avatar";

export const AthletePassportPhoto = ({ id }: { id?: string }) => {
  const { data: athlete } = api.athlete.getById.useQuery(
    { id: id! },
    { enabled: !!id },
  );

  const utils = api.useContext();
  const { mutateAsync: getPassportPhotoPutUrl } =
    api.athlete.getPassportPhotoPutUrl.useMutation();

  const resizeAndUploadImage = async (file: File) => {
    if (!id) return;

    let rotatedFile;
    try {
      rotatedFile = await Rotator.createRotatedImageAsync(file, "blob");
    } catch (err) {
      console.warn("Failed to rotate image. Proceeding without rotation.");
      rotatedFile = file;
    }

    const blob = await scaleImage(rotatedFile, 300, 400);

    const url = await getPassportPhotoPutUrl({
      athleteId: id,
      contentType: file.type,
    });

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
  targetHeight: number,
): Promise<Blob> => {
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
        targetHeight,
      );

      // Convert the cropped image to a blob ready for upload.
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Failed to resize image"));
        }
      }, "image/jpeg");
    };
    img.onerror = reject;
  });
};
