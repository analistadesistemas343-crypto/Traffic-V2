

export const fileFilter = ( req: Express.Request, file: Express.Multer.File, cb: Function ) => {

    if ( !file ) return cb( new Error('File is empty'), false );

    const fileExtension = file.mimetype.split('/')[1];
    const validExtencions = ['pdf', 'png', 'pdf', 'jpg', 'jpeg', 'mp4'];
    if ( validExtencions.includes( fileExtension ) ) {
        return cb( null, true );
    }

    cb(null, false);
}