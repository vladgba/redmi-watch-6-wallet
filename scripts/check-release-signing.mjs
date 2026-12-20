import { accessSync, constants } from 'node:fs';
import { join } from 'node:path';

const hasSigningPair = directory => {
    try {
        for (const name of ['private.pem', 'certificate.pem']) {
            accessSync(join(directory, name), constants.R_OK);
        }
        return true;
    } catch {
        return false;
    }
};

if (!['sign/release', 'sign'].some(hasSigningPair)) {
    console.error('Для release-сборки положите private.pem и certificate.pem в sign/release/.');
    process.exitCode = 1;
}
