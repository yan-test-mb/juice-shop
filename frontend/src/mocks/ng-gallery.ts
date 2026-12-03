/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, Directive, Injectable, Input } from '@angular/core'

export class GalleryRef {
    /**
     * @param _data - Image data accepted by the stand-in gallery.
     * @returns Nothing; adds the image.
     */
    addImage (_data: any) {}
    /**
     * @param _items - Items accepted by the stand-in gallery.
     * @returns Nothing; loads the gallery ref.
     */
    load (_items: any[]) {}
}

@Injectable({ providedIn: 'root' })
export class Gallery {
    /**
     * @param _id - Gallery identifier; unused by the test double.
     * @returns A stand-in gallery reference for use in tests.
     */
    ref (_id?: string): GalleryRef {
        return new GalleryRef()
    }
}

@Component({ selector: 'gallery', template: '<ng-content></ng-content>', standalone: true })
export class GalleryComponent {
    @Input() autoplay: boolean
    @Input() thumbs: boolean
    @Input() counter: boolean
    @Input() imageSize: string
}

@Directive({ selector: '[galleryImageDef]', standalone: true })
export class GalleryImageDef {}
